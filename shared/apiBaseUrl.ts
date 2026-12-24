/** Normalize API configuration for Vercel and local Vite development. */
export function normalizeApiBaseUrl(value: string | undefined, fallback = '/api'): string {
  const raw = String(value || fallback).trim().replace(/\/+$/, '');
  if (!raw) return '/api';

  if (/^https?:\/\//i.test(raw)) {
    const url = new URL(raw);
    const pathname = url.pathname.replace(/\/+$/, '');
    return `${url.origin}${pathname || '/api'}`;
  }

  const path = raw.startsWith('/') ? raw : `/${raw}`;
  return path === '/' ? '/api' : path;
}
