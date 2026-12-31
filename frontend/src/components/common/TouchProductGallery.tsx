import React, { useEffect, useRef, useState } from 'react';
import { fallbackBrokenImage, imageSizes, imageSrcSet, resolveImage } from '../../utils/resolveImage';

interface TouchProductGalleryProps {
  images: string[];
  alt: string;
  eager?: boolean;
  priority?: boolean;
  fadeMs?: number;
  firstImageOnly?: boolean;
  pressHoldImage?: string;
}

export const TouchProductGallery: React.FC<TouchProductGalleryProps> = ({ images, alt, eager = false, priority = false, fadeMs = 700, firstImageOnly = false, pressHoldImage }) => {
  const galleryRef = useRef<HTMLDivElement>(null);
  const suppressClickRef = useRef(false);
  const startXRef = useRef<number | null>(null);
  const startYRef = useRef<number | null>(null);
  const holdStartRef = useRef<{ x: number; y: number } | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const releaseTimerRef = useRef<number | null>(null);
  const [pressImageVisible, setPressImageVisible] = useState(false);
  const [pressImageHeld, setPressImageHeld] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const displayImages = images.filter(Boolean).slice(0, firstImageOnly ? 1 : 4);

  useEffect(() => () => {
    if (holdTimerRef.current !== null) window.clearTimeout(holdTimerRef.current);
    if (releaseTimerRef.current !== null) window.clearTimeout(releaseTimerRef.current);
  }, []);

  if (!displayImages.length) return null;

  const onTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    startXRef.current = event.touches[0]?.clientX ?? null;
    startYRef.current = event.touches[0]?.clientY ?? null;
    suppressClickRef.current = false;
  };
  const onTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const startX = startXRef.current;
    const startY = startYRef.current;
    const end = event.changedTouches[0];
    if (startX !== null && startY !== null && end && Math.abs(end.clientX - startX) > 12 && Math.abs(end.clientX - startX) > Math.abs(end.clientY - startY)) {
      suppressClickRef.current = true;
      window.setTimeout(() => { suppressClickRef.current = false; }, 350);
    }
  };

  const stopPress = () => {
    if (holdTimerRef.current !== null) window.clearTimeout(holdTimerRef.current);
    holdTimerRef.current = null;
    holdStartRef.current = null;
    setPressImageHeld(false);
    if (pressImageVisible) releaseTimerRef.current = window.setTimeout(() => setPressImageVisible(false), 500);
  };

  return (
    <div
      ref={galleryRef}
      className={`touch-product-gallery${firstImageOnly ? ' is-single-image' : ''}`}
      aria-label={`${alt} product images`}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onPointerDown={(event) => {
        if (!pressHoldImage || event.pointerType !== 'touch') return;
        if (releaseTimerRef.current !== null) window.clearTimeout(releaseTimerRef.current);
        holdStartRef.current = { x: event.clientX, y: event.clientY };
        holdTimerRef.current = window.setTimeout(() => { setPressImageVisible(true); setPressImageHeld(true); }, 250);
      }}
      onPointerMove={(event) => {
        if (holdStartRef.current && Math.hypot(event.clientX - holdStartRef.current.x, event.clientY - holdStartRef.current.y) > 10) stopPress();
      }}
      onPointerUp={stopPress}
      onPointerCancel={stopPress}
      onContextMenu={(event) => { if (pressHoldImage) event.preventDefault(); }}
      onClickCapture={(event) => {
        if (suppressClickRef.current) { event.preventDefault(); event.stopPropagation(); }
      }}
      onScroll={(event) => {
        const element = event.currentTarget;
        if (element.clientWidth) setActiveIndex(Math.round(element.scrollLeft / element.clientWidth));
      }}
    >
      <div className="touch-product-gallery-track">
        {displayImages.map((image, index) => (
          <div className="touch-product-gallery-slide" key={`${image}-${index}`}>
            <img data-active={index === activeIndex} style={{ transitionDuration: `${fadeMs}ms` }} src={resolveImage(image, 600)} srcSet={imageSrcSet(image)} sizes={imageSizes('100vw', '290px')} width={600} height={750} onError={fallbackBrokenImage} alt={index === 0 ? alt : `${alt} gallery image ${index + 1}`} loading={index === 0 && eager ? 'eager' : 'lazy'} fetchPriority={index === 0 && eager && priority ? 'high' : 'low'} decoding="async" />
          </div>
        ))}
      </div>
      {pressHoldImage && pressImageVisible && <img className={`touch-product-press-hold-image${pressImageHeld ? ' is-held' : ''}`} src={resolveImage(pressHoldImage, 600)} onError={fallbackBrokenImage} alt={`${alt} alternate view`} loading="eager" fetchPriority="low" decoding="async" />}
      {displayImages.length > 1 && <div className="touch-product-gallery-dots" aria-hidden="true">
        {displayImages.map((image, index) => <span key={`${image}-dot-${index}`} className={index === activeIndex ? 'is-active' : ''} />)}
      </div>}
    </div>
  );
};
