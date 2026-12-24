import { resolveImage as resolveLocalImage } from '../../../shared/resolveImage';

const API_BASE_URL = (import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
export const resolveImage = (value: unknown, fallback = '/no-image.svg') => resolveLocalImage(value, API_BASE_URL, fallback);
