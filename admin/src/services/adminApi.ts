const configuredApiUrl = (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || 'https://kyraa-backend.onrender.com').trim().replace(/\/+$/, '');
const apiOriginOrPath = configuredApiUrl.replace(/(?:\/api)+$/i, '');
export const API_BASE_URL = `${apiOriginOrPath}/api` || '/api';
export const STORE_URL = (import.meta.env.VITE_STORE_URL || (import.meta.env.DEV ? 'http://localhost:5173' : 'https://kyraastyle.com')).replace(/\/$/, '');
export const ADMIN_TOKEN_KEY = 'kyraa_admin_token';
export const ADMIN_UNAUTHORIZED_EVENT = 'kyraa-admin-unauthorized';

export async function adminFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const headers = new Headers(init.headers || {});
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (token && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${token}`);
  const response = await fetch(input, { ...init, headers, cache: 'no-store' });
  if (response.status === 401) {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    window.dispatchEvent(new Event(ADMIN_UNAUTHORIZED_EVENT));
  }
  return response;
}
