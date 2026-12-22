import { resolveImage as resolveLocalImage } from '../../../shared/resolveImage';
import { API_BASE_URL } from '../services/apiConfig';

export const resolveImage = (value: unknown, _width?: number, fallback = '/no-image.svg') => resolveLocalImage(value, API_BASE_URL, fallback);
