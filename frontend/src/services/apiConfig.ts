// Use the same-origin proxy in every environment. Vite proxies /api locally;
// Vercel proxies /api to Render. This keeps the session cookie first-party so
// OTP, favorites, bag, profile, and checkout all observe the same login.
export const API_BASE_URL = '/api';

export const apiUrl = (path: string): URL =>
  API_BASE_URL.startsWith('/')
    ? new URL(`${API_BASE_URL}${path}`, window.location.origin)
    : new URL(`${API_BASE_URL}${path}`);
