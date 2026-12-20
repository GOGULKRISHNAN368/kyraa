const CLOUDINARY_UPLOAD_MARKER = '/image/upload/';

/**
 * Checks whether a URL is a Cloudinary image delivery URL.
 */
export function isCloudinaryUrl(url?: string | null): url is string {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url);
    return parsed.hostname === 'res.cloudinary.com' && parsed.pathname.includes(CLOUDINARY_UPLOAD_MARKER);
  } catch {
    return false;
  }
}

/**
 * Returns true if the Cloudinary delivery path already contains transformation
 * parameters immediately after `/image/upload/` (e.g. `f_auto,q_auto,w_1200/`).
 */
function hasExistingTransform(rest: string): boolean {
  const firstSegment = rest.split('/')[0] || '';
  if (!firstSegment || /^v\d+$/.test(firstSegment)) return false;
  return /(^|,)(f|q|w|h|c|dpr|g|ar|e|b)_/.test(firstSegment);
}

/**
 * Applies `f_auto,q_auto,c_limit,w_<width>` delivery optimization strictly to
 * untransformed Cloudinary URLs. Non-Cloudinary URLs are returned unchanged.
 */
export function optimizeCloudinaryUrl(url: string, width?: number): string {
  if (!isCloudinaryUrl(url)) return url;

  const markerIndex = url.indexOf(CLOUDINARY_UPLOAD_MARKER);
  if (markerIndex === -1) return url;

  const prefix = url.slice(0, markerIndex + CLOUDINARY_UPLOAD_MARKER.length);
  const rest = url.slice(markerIndex + CLOUDINARY_UPLOAD_MARKER.length);

  if (hasExistingTransform(rest)) {
    return url;
  }

  const transforms = ['f_auto', 'q_auto'];
  if (width && width > 0) {
    transforms.push('c_limit', `w_${Math.round(width)}`);
  }

  return `${prefix}${transforms.join(',')}/${rest}`;
}

/**
 * Builds a responsive `srcSet` string for Cloudinary image URLs only.
 * Returns `undefined` for non-Cloudinary sources so browsers use `src` directly.
 */
export function buildCloudinarySrcSet(url: string, widths: number[]): string | undefined {
  if (!isCloudinaryUrl(url)) return undefined;

  const markerIndex = url.indexOf(CLOUDINARY_UPLOAD_MARKER);
  if (markerIndex === -1) return undefined;

  const rest = url.slice(markerIndex + CLOUDINARY_UPLOAD_MARKER.length);
  if (hasExistingTransform(rest)) return undefined;

  return widths.map((w) => `${optimizeCloudinaryUrl(url, w)} ${w}w`).join(', ');
}
