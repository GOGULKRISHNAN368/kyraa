import { resolveImage as resolveLocalImage } from '../../../shared/resolveImage';
import { API_BASE_URL } from '../services/apiConfig';
import type React from 'react';

export const resolveImage = (value: unknown, _width?: number, fallback = '/no-image.svg') => resolveLocalImage(value, API_BASE_URL, fallback);

export const fallbackBrokenImage = (event: React.SyntheticEvent<HTMLImageElement>) => {
  const image = event.currentTarget;
  if (!image.src.endsWith('/no-image.svg')) image.src = '/no-image.svg';
};
