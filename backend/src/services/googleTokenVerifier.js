const { OAuth2Client } = require('google-auth-library');

const NETWORK_ERROR_CODES = new Set([
  'ENOTFOUND', 'EAI_AGAIN', 'ETIMEDOUT', 'ECONNRESET', 'ECONNREFUSED',
  'EHOSTUNREACH', 'EPIPE', 'EACCES', 'UND_ERR_CONNECT_TIMEOUT'
]);

let defaultClient;

const isNetworkError = (error) => {
  let current = error;
  while (current) {
    if (NETWORK_ERROR_CODES.has(current.code)) return true;
    if (Number(current.response?.status) >= 500) return true;
    current = current.cause;
  }
  return false;
};

const safeReason = (error) => String(error?.message || error?.name || 'Unknown verification error')
  .replace(/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g, '[redacted-token]')
  .replace(/(credential|id[_-]?token|access[_-]?token)(\s*[:=]\s*)[^\s,;]+/gi, '$1$2[redacted]')
  .replace(/Bearer\s+[^\s,;]+/gi, 'Bearer [redacted]')
  .replace(/[\r\n]+/g, ' ')
  .slice(0, 180);

const verifyGoogleCredential = async (credential, options = {}) => {
  const audience = options.audience ?? String(process.env.GOOGLE_CLIENT_ID || '').trim();
  const client = options.client || (defaultClient ||= new OAuth2Client(audience));
  const pause = options.pause || ((milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds)));
  const logger = options.logger || console.error;

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const ticket = await client.verifyIdToken({ idToken: credential, audience });
      return ticket.getPayload();
    } catch (error) {
      const code = error?.code || error?.cause?.code || error?.response?.status || 'verification_error';
      logger(`[Google Auth] ID token verification failed attempt=${attempt} code=${code} reason=${safeReason(error)}`);
      if (!isNetworkError(error)) return { invalidToken: true };
      if (attempt === 3) return { networkFailure: true };
      await pause(options.retryDelayMs ?? 1500);
    }
  }
  return { networkFailure: true };
};

module.exports = { verifyGoogleCredential, isNetworkError };
