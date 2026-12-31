import { resolveImage as resolveLocalImage } from '../../../shared/resolveImage';
import { API_BASE_URL } from '../services/apiConfig';
import type React from 'react';

const RESPONSIVE_WIDTHS = [240, 360, 480, 720, 1080, 1440] as const;

export const resolveImage = (value: unknown, width?: number, fallback = '/no-image.svg') => {
  const resolved = resolveLocalImage(value, API_BASE_URL, fallback);
  if (!width || !RESPONSIVE_WIDTHS.includes(width as typeof RESPONSIVE_WIDTHS[number]) || !resolved.includes('/uploads/')) return resolved;
  try {
    const url = new URL(resolved, typeof window === 'undefined' ? 'http://localhost' : window.location.origin);
    url.searchParams.set('w', String(width));
    return url.origin === 'http://localhost' && typeof window === 'undefined' ? `${url.pathname}${url.search}` : url.toString();
  } catch { return resolved; }
};

export const imageSrcSet = (value: unknown) => RESPONSIVE_WIDTHS.map((width) => `${resolveImage(value, width)} ${width}w`).join(', ');
export const imageSizes = (mobile = '100vw', desktop = '50vw') => `(max-width: 640px) ${mobile}, ${desktop}`;

export const fallbackBrokenImage = (event: React.SyntheticEvent<HTMLImageElement>) => {
  const image = event.currentTarget;
  if (!image.src.endsWith('/no-image.svg')) image.src = '/no-image.svg';
};
