export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const TOKEN_KEY = 'kyraa_admin_token';

export const getAdminToken = () => localStorage.getItem(TOKEN_KEY);
export const clearAdminToken = () => localStorage.removeItem(TOKEN_KEY);

export async function loginAdmin(email: string, password: string) {
  const response = await fetch(`${API_BASE_URL}/auth/admin/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const json = await response.json();
  if (!response.ok || !json.success || !json.data?.token) throw new Error(json.error || 'Admin sign-in failed.');
  localStorage.setItem(TOKEN_KEY, json.data.token);
  return json.data.user;
}

export async function adminFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const headers = new Headers(init.headers || {});
  const token = getAdminToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const response = await fetch(input, { ...init, headers, cache: 'no-store' });
  if ((response.status === 401 || response.status === 403) && !String(input).includes('/auth/admin/login')) {
    clearAdminToken();
    window.location.assign('/login');
  }
  return response;
}
