// Production uses the Vercel same-origin rewrite. Local development can use
// the configured API host directly, avoiding a second local backend setup.
const configuredApiOrigin = String(
  import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || ''
).trim().replace(/\/+$/, '').replace(/(?:\/api)+$/i, '');

export const API_BASE_URL = import.meta.env.DEV && configuredApiOrigin
  ? `${configuredApiOrigin}/api`
  : '/api';

export const apiUrl = (path: string): URL =>
  API_BASE_URL.startsWith('/')
    ? new URL(`${API_BASE_URL}${path}`, window.location.origin)
    : new URL(`${API_BASE_URL}${path}`);
