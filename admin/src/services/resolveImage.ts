import { resolveImage as resolveLocalImage } from '../../../shared/resolveImage';
import { API_BASE_URL } from './adminApi';
export const resolveImage = (value: unknown, fallback = '/no-image.svg') => resolveLocalImage(value, API_BASE_URL, fallback);
