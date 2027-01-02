const DEFAULT_TIMEOUT_MS = 60_000;
const DEFAULT_MAX_WAIT_MS = 120_000;
const RETRY_DELAY_MS = 4_000;
const RETRYABLE_STATUS = new Set([502, 503, 504]);

export interface ApiFetchOptions {
  timeoutMs?: number;
  maxWaitMs?: number;
  retry?: boolean;
}

const wakeTokens = new Set<symbol>();
const wakeListeners = new Set<() => void>();
let wakeSnapshot = false;

const notifyWake = () => {
  const next = wakeTokens.size > 0;
  if (next === wakeSnapshot) return;
  wakeSnapshot = next;
  wakeListeners.forEach((listener) => listener());
};

const markWaking = (token: symbol) => {
  if (wakeTokens.has(token)) return;
  wakeTokens.add(token);
  notifyWake();
};

const clearWaking = (token: symbol) => {
  if (!wakeTokens.delete(token)) return;
  notifyWake();
};

export const subscribeBackendWake = (listener: () => void) => {
  wakeListeners.add(listener);
  return () => {
    wakeListeners.delete(listener);
  };
};

export const getBackendWakeSnapshot = () => wakeSnapshot;
export const getBackendWakeServerSnapshot = () => false;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function apiFetch(
  input: RequestInfo | URL,
  init: RequestInit = {},
  options: ApiFetchOptions = {}
): Promise<Response> {
  const method = (init.method || 'GET').toUpperCase();
  const retry = options.retry ?? (method === 'GET' || method === 'HEAD');
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const maxWaitMs = options.maxWaitMs ?? DEFAULT_MAX_WAIT_MS;
  const startedAt = Date.now();
  const token = Symbol('api-wake');
  let slowTimer: number | null = null;

  if (typeof window !== 'undefined') {
    slowTimer = window.setTimeout(() => markWaking(token), 2_000);
  }

  try {
    for (let attempt = 1; ; attempt += 1) {
      const controller = new AbortController();
      const externalSignal = init.signal;
      let externallyAborted = Boolean(externalSignal?.aborted);
      let timedOut = false;
      const onExternalAbort = () => {
        externallyAborted = true;
        controller.abort();
      };

      if (externalSignal) {
        if (externalSignal.aborted) controller.abort();
        else externalSignal.addEventListener('abort', onExternalAbort, { once: true });
      }

      const timeout = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, timeoutMs);

      let response: Response;
      try {
        response = await fetch(input, { ...init, signal: controller.signal });
      } catch (error) {
        clearTimeout(timeout);
        externalSignal?.removeEventListener('abort', onExternalAbort);
        if (externallyAborted || !retry || Date.now() - startedAt >= maxWaitMs) throw error;

        if (slowTimer !== null) {
          window.clearTimeout(slowTimer);
          slowTimer = null;
        }
        markWaking(token);
        const delay = Math.min(RETRY_DELAY_MS * attempt, 8_000);
        if (Date.now() - startedAt + delay >= maxWaitMs) throw error;
        await sleep(delay);
        if (externalSignal?.aborted) throw error;
        continue;
      }

      clearTimeout(timeout);
      externalSignal?.removeEventListener('abort', onExternalAbort);

      if (retry && RETRYABLE_STATUS.has(response.status) && !externallyAborted && Date.now() - startedAt < maxWaitMs) {
        response.body?.cancel().catch(() => undefined);
        if (slowTimer !== null) {
          window.clearTimeout(slowTimer);
          slowTimer = null;
        }
        markWaking(token);
        const delay = Math.min(RETRY_DELAY_MS * attempt, 8_000);
        if (Date.now() - startedAt + delay >= maxWaitMs) return response;
        await sleep(delay);
        if (externalSignal?.aborted) throw new DOMException('The operation was aborted.', 'AbortError');
        continue;
      }

      return response;
    }
  } finally {
    if (slowTimer !== null) window.clearTimeout(slowTimer);
    clearWaking(token);
  }
}
