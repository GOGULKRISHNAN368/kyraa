import { normalizeApiBaseUrl } from '../../../shared/apiBaseUrl';

const configuredApiUrl = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL;
const productionApiUrl = import.meta.env.DEV ? '/api' : 'https://kyraa-backend.onrender.com/api';
export const API_BASE_URL = normalizeApiBaseUrl(configuredApiUrl, productionApiUrl);

export const apiUrl = (path: string): URL =>
  API_BASE_URL.startsWith('/')
    ? new URL(`${API_BASE_URL}${path}`, window.location.origin)
    : new URL(`${API_BASE_URL}${path}`);
