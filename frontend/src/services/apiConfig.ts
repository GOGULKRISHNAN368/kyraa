const configuredApiUrl = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? '/api' : 'https://kyraa-backend.onrender.com')
).trim().replace(/\/+$/, '');

// Vercel users sometimes enter only the Render origin. This app's API routes
// are mounted under /api, so normalize both origin-only and already-prefixed URLs.
export const API_BASE_URL = /\/api$/i.test(configuredApiUrl)
  ? configuredApiUrl
  : `${configuredApiUrl}/api`;

export const apiUrl = (path: string): URL =>
  API_BASE_URL.startsWith('/')
    ? new URL(`${API_BASE_URL}${path}`, window.location.origin)
    : new URL(`${API_BASE_URL}${path}`);
