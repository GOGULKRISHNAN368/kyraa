/** Returns a local app path for image display and never forwards remote URLs. */
export function resolveImage(value: unknown, apiBaseUrl = '', fallback = '/no-image.svg'): string {
  const raw = typeof value === 'string'
    ? value.trim()
    : value && typeof value === 'object' && 'url' in value
      ? String((value as { url?: unknown }).url || '').trim()
      : '';

  if (!raw) return fallback;
  if (/^blob:/i.test(raw)) return raw;
  if (/^https?:\/\//i.test(raw) || /^\/\//.test(raw) || /^data:/i.test(raw)) return fallback;
  if (raw.startsWith('/uploads/')) {
    try { return `${new URL(apiBaseUrl).origin}${raw}`; } catch { return raw; }
  }
  if (raw.startsWith('/') || raw.startsWith('./')) return raw;
  return fallback;
}
