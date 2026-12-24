const configuredApiUrl = (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || (import.meta.env.DEV ? '/api' : 'https://kyraa-backend.onrender.com')).trim().replace(/\/+$/, '');
const apiOriginOrPath = configuredApiUrl.replace(/(?:\/api)+$/i, '');
export const API_BASE_URL = `${apiOriginOrPath}/api` || '/api';
export const STORE_URL = (import.meta.env.VITE_STORE_URL || (import.meta.env.DEV ? 'http://localhost:5173' : 'https://kyraastyle.com')).replace(/\/$/, '');

export async function adminFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const headers = new Headers(init.headers || {});
  const token = localStorage.getItem('kyraa_admin_token');
  if (token && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${token}`);
  return fetch(input, { ...init, headers, cache: 'no-store' });
}
