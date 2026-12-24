import React, { useEffect, useRef, useState } from 'react';
import { fallbackBrokenImage, resolveImage } from '../../utils/resolveImage';

interface TouchProductGalleryProps {
  images: string[];
  alt: string;
  eager?: boolean;
  fadeMs?: number;
  firstImageOnly?: boolean;
}

export const TouchProductGallery: React.FC<TouchProductGalleryProps> = ({ images, alt, eager = false, fadeMs = 700, firstImageOnly = false }) => {
  const galleryRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);
  const suppressClickRef = useRef(false);
  const startXRef = useRef<number | null>(null);
  const startYRef = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const displayImages = images.filter(Boolean).slice(0, firstImageOnly ? 1 : 4);

  useEffect(() => {
    const gallery = galleryRef.current;
    if (!gallery || displayImages.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver((entries) => {
      if (startedRef.current || !entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.6)) return;
      startedRef.current = true;
      window.setTimeout(() => {
        if (!gallery.isConnected) return;
        gallery.scrollTo({ left: gallery.clientWidth, behavior: 'smooth' });
        window.setTimeout(() => {
          if (gallery.isConnected) gallery.scrollTo({ left: 0, behavior: 'smooth' });
        }, 1500);
      }, 600);
      observer.disconnect();
    }, { threshold: [0.6] });
    observer.observe(gallery);
    return () => observer.disconnect();
  }, [displayImages.length]);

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

  return (
    <div
      ref={galleryRef}
      className="touch-product-gallery"
      aria-label={`${alt} product images`}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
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
            <img data-active={index === activeIndex} style={{ transitionDuration: `${fadeMs}ms` }} src={resolveImage(image, 600)} onError={fallbackBrokenImage} alt={index === 0 ? alt : `${alt} gallery image ${index + 1}`} loading={index === 0 && eager ? 'eager' : 'lazy'} decoding="async" />
          </div>
        ))}
      </div>
      {displayImages.length > 1 && <div className="touch-product-gallery-dots" aria-hidden="true">
        {displayImages.map((image, index) => <span key={`${image}-dot-${index}`} className={index === activeIndex ? 'is-active' : ''} />)}
      </div>}
    </div>
  );
};
