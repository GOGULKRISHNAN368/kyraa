import React, { useState, useRef, useCallback, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { selectNewArrivals, useHomepageCatalog } from '../services/homepageCatalog';
import { fallbackBrokenImage, resolveImage } from '../utils/resolveImage';
import { TouchProductGallery } from './common/TouchProductGallery';
import { FavoriteButton } from './FavoriteButton';
import { useTouchAutoSlide } from '../hooks/useTouchAutoSlide';
import { Link } from 'react-router-dom';
import { productPagePath } from '../utils/productRoute';

export const NewArrivals: React.FC = () => {
  const { products } = useHomepageCatalog();
  const items = selectNewArrivals(products, 5).map((product) => ({
    id: product.id,
    designer: product.designer || product.brand || 'KYRAA ATELIER',
    category: product.name,
    price: product.price > 0 ? '₹' + product.price.toLocaleString('en-IN') : '',
    originalPrice: product.price > 0 && product.originalPrice > product.price ? '₹' + product.originalPrice.toLocaleString('en-IN') : '',
    discount: product.price > 0 && product.discountPercent > 0 ? product.discountPercent + '% off' : '',
    modelImage: product.images[0],
    dressImage: product.images[1] || product.images[0],
    images: product.images,
    link: productPagePath(product),
    tag: product.tag || ''
  }));
  const [revealedCards, setRevealedCards] = useState<Record<string, boolean>>({});
  const scrollRef = useRef<HTMLDivElement>(null);
  const touchLayout = useTouchAutoSlide(scrollRef, items.length, undefined, items.length > 1, true, 'forward', true, 1);
  const displayItems = touchLayout ? [...items, ...items, ...items] : items;
  const revealCardDress = useCallback((id: string) => {
    setRevealedCards((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }, []);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const lastMobileScrollLeftRef = useRef<number | null>(null);
  const lastMobileScrollAtRef = useRef(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const isAnimatingRef = useRef(false);

  // Hover 3D tilt tracking for cursor
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [tilt, setTilt] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Update 3D transforms for cards based on horizontal position in viewport
  const update3DTransforms = useCallback(() => {
    if (!scrollRef.current) return;
    const container = scrollRef.current;
    const containerRect = container.getBoundingClientRect();
    const containerCenter = containerRect.left + containerRect.width / 2;
    const mobileTouchCoverflow = touchLayout && window.matchMedia('(max-width: 767px)').matches;
    if (mobileTouchCoverflow) {
      if (lastMobileScrollLeftRef.current !== null && Math.abs(container.scrollLeft - lastMobileScrollLeftRef.current) > 0.1) {
        lastMobileScrollAtRef.current = performance.now();
      }
      lastMobileScrollLeftRef.current = container.scrollLeft;
    }
    const mobileTrackMoving = mobileTouchCoverflow && performance.now() - lastMobileScrollAtRef.current < 180;

    cardRefs.current.forEach((card, idx) => {
      if (!card) return;

      if (touchLayout && !mobileTouchCoverflow) {
        card.style.transform = 'none';
        card.style.opacity = '';
        card.style.transition = '';
        return;
      }

      if (!mobileTouchCoverflow) card.style.opacity = '';

      // Don't override tilt if actively hovered by cursor on desktop
      if (hoveredCardId === displayItems[idx]?.id) {
        return;
      }

      const cardRect = card.getBoundingClientRect();
      const cardCenter = cardRect.left + cardRect.width / 2;
      const offset = (cardCenter - containerCenter) / (containerRect.width / 2);
      const clampedOffset = Math.max(-1.4, Math.min(1.4, offset));

      // 3D Coverflow math:
      // Cards to left tilt right, cards to right tilt left
      const rotateY = clampedOffset * -16; // -22.4deg to +22.4deg
      const translateZ = (1 - Math.min(1, Math.abs(clampedOffset))) * 40 - 40; // -40px to 0px
      const scale = 1 - Math.min(1, Math.abs(clampedOffset)) * 0.06; // 0.94 to 1.0

      card.style.transform = `perspective(1000px) rotateY(${rotateY.toFixed(2)}deg) translateZ(${translateZ.toFixed(1)}px) scale(${scale.toFixed(3)})`;
      if (mobileTouchCoverflow) {
        // Follow each scroll frame directly, then ease into place after motion stops.
        card.style.transition = mobileTrackMoving
          ? 'transform 0ms linear, opacity 240ms ease-out'
          : 'transform 420ms cubic-bezier(.22,.61,.36,1), opacity 240ms ease-out';
        const distanceFromCenter = Math.abs(offset);
        card.style.opacity = distanceFromCenter <= 0.68
          ? '1'
          : Math.max(0, Math.min(1, (0.92 - distanceFromCenter) / 0.24)).toFixed(3);
      } else {
        card.style.transition = '';
      }
    });

    let nearestIndex = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;
    cardRefs.current.forEach((card, index) => {
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const distance = Math.abs(rect.left + rect.width / 2 - containerCenter);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });
    if (touchLayout && items.length) {
      const nextSlide = nearestIndex % items.length;
      setActiveSlide((current) => current === nextSlide ? current : nextSlide);
    }
    const { scrollLeft, scrollWidth, clientWidth } = container;
    setCanScrollLeft(scrollLeft > 15);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 15);
  }, [displayItems, hoveredCardId, items.length, touchLayout]);

  useEffect(() => {
    requestAnimationFrame(update3DTransforms);
  }, [items, update3DTransforms]);

  useEffect(() => {
    update3DTransforms();
    const current = scrollRef.current;
    if (current) {
      let mobileIdleTimer: number | null = null;
      const handleScroll = () => {
        update3DTransforms();
        if (window.matchMedia('(max-width: 767px)').matches) {
          if (mobileIdleTimer !== null) window.clearTimeout(mobileIdleTimer);
          mobileIdleTimer = window.setTimeout(update3DTransforms, 200);
        }
      };

      current.addEventListener('scroll', handleScroll, { passive: true });
      window.addEventListener('resize', update3DTransforms);
      return () => {
        current.removeEventListener('scroll', handleScroll);
        window.removeEventListener('resize', update3DTransforms);
        if (mobileIdleTimer !== null) window.clearTimeout(mobileIdleTimer);
      };
    }
  }, [update3DTransforms]);

  // Gentle, cinematic smooth scroll animation (850ms duration with ease-out quintic easing)
  const smoothScrollTo = (targetScrollLeft: number, duration: number = 850) => {
    if (!scrollRef.current) return;
    const container = scrollRef.current;
    const start = container.scrollLeft;
    const change = targetScrollLeft - start;
    const startTime = performance.now();

    // Ease-out quintic curve: starts with gentle momentum, glides softly to a stop
    const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5);

    isAnimatingRef.current = true;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutQuint(progress);

      container.scrollLeft = start + change * eased;
      update3DTransforms();

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        isAnimatingRef.current = false;
        update3DTransforms();
      }
    };

    requestAnimationFrame(step);
  };

  // Handle smooth 3D carousel scroll with gentle pacing
  const handleScroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const container = scrollRef.current;
    const cardStep = 275; // Advance smoothly by 1 card width + gap
    const target = container.scrollLeft + (direction === 'left' ? -cardStep : cardStep);
    const maxScroll = container.scrollWidth - container.clientWidth;
    const clampedTarget = Math.max(0, Math.min(maxScroll, target));
    smoothScrollTo(clampedTarget, 850);
  };

  const goToSlide = (index: number) => {
    const track = scrollRef.current;
    if (!track) return;
    const slideIndex = touchLayout ? items.length + index : index;
    const card = cardRefs.current[slideIndex];
    if (!card) return;
    const target = Math.max(0, card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      track.scrollLeft = target;
      update3DTransforms();
      return;
    }
    smoothScrollTo(target, 650);
  };

  // 3D Tilt on mouse move
  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rotateX = -((y - rect.height / 2) / (rect.height / 2)) * 8;
    const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 8;
    setTilt({ x: rotateX, y: rotateY });
    setHoveredCardId(id);
  };

  const handleMouseLeave = () => {
    setHoveredCardId(null);
    setTilt({ x: 0, y: 0 });
    update3DTransforms();
  };

  if (!items.length) return null;

  return (
    <section className="py-4 lg:py-14 bg-white relative overflow-hidden">
      <div className="wrapperContainer">
        {/* Section Heading with Centered Diamond Accent Line */}
        <div className="text-center mb-3 lg:mb-10">
          <h2 className="font-serif text-3xl lg:text-4xl text-[#1a1a1a] font-normal tracking-wide">
            New Arrivals
          </h2>
          <div className="relative flex items-center justify-center w-28 mx-auto mt-2.5">
            <div className="w-full h-px bg-gray-300" />
            <span className="absolute bg-white px-1 text-[#b38e5d] text-[10px]">
              &#9670;
            </span>
          </div>
        </div>

        {/* 3D Motion Carousel Container */}
        <div className="relative group/carousel max-w-[1360px] mx-auto px-1 [perspective:1200px]">
          {/* Left 3D Arrow Navigation Button */}
          <button
            onClick={() => handleScroll('left')}
            aria-label="Previous dresses"
            disabled={!canScrollLeft}
            style={touchLayout ? { display: 'none' } : undefined}
            className={`mobile-carousel-arrow w-10 h-10 rounded-full bg-white shadow-xl text-gray-800 hover:text-black hover:bg-gray-50 flex items-center justify-center absolute -left-2 sm:-left-4 top-[35%] -translate-y-1/2 z-30 transition-all duration-300 cursor-pointer border border-gray-200 active:scale-90 ${
              canScrollLeft ? 'opacity-100 hover:scale-110' : 'opacity-30 cursor-not-allowed'
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Right 3D Arrow Navigation Button */}
          <button
            onClick={() => handleScroll('right')}
            aria-label="Next dresses"
            disabled={!canScrollRight}
            style={touchLayout ? { display: 'none' } : undefined}
            className={`mobile-carousel-arrow w-10 h-10 rounded-full bg-white shadow-xl text-gray-800 hover:text-black hover:bg-gray-50 flex items-center justify-center absolute -right-2 sm:-right-4 top-[35%] -translate-y-1/2 z-30 transition-all duration-300 cursor-pointer border border-gray-200 active:scale-90 ${
              canScrollRight ? 'opacity-100 hover:scale-110' : 'opacity-30 cursor-not-allowed'
            }`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Horizontally Scrollable 3D Track with Gentle Easing */}
          <div
            ref={scrollRef}
            className="mobile-single-card-track mobile-new-arrivals-track flex gap-4 sm:gap-5 overflow-x-auto scrollbar-none py-1 px-0 [transform-style:preserve-3d]"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {displayItems.map((item, idx) => {
              const isHovered = hoveredCardId === item.id;

              return (
                <Link
                  key={`${item.id}-${idx}`}
                  to={item.link}
                  ref={(el) => { cardRefs.current[idx] = el; }}
                  className="mobile-touch-product-slide group flex-none w-[220px] sm:w-[245px] md:w-[260px] lg:w-[252px] xl:w-[262px] flex flex-col cursor-pointer select-none transition-transform duration-700 cubic-bezier(0.16,1,0.3,1) will-change-transform"
                  style={
                    isHovered
                      ? {
                          transform: `perspective(1000px) rotateX(${tilt.x.toFixed(2)}deg) rotateY(${tilt.y.toFixed(2)}deg) translateZ(30px) scale(1.04)`,
                          zIndex: 25,
                          transition: 'transform 0.25s ease-out'
                        }
                      : {}
                  }
                  onMouseEnter={() => {
                    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) revealCardDress(item.id);
                  }}
                  onMouseMove={(e) => handleMouseMove(e, item.id)}
                  onMouseLeave={handleMouseLeave}
                >
                  {/* ================= 1. Image Container (Clean 3D Card with Zero Text) ================= */}
                  <div className="mobile-new-arrival-card-image touch-product-gallery-host relative aspect-[1/1.38] rounded-xl overflow-hidden bg-neutral-100 shadow-md group-hover:shadow-2xl transition-all duration-500 ease-out">
                    <FavoriteButton productId={item.id} className="absolute right-2 top-2 z-20 h-8 w-8" />
                    {/* Model Image (Visible by default) */}
                    <img
                      src={resolveImage(item.modelImage, 600)}
                    onError={fallbackBrokenImage}
                      alt={item.category}
                      className="touch-product-desktop-image product-card-primary-image absolute inset-0 w-full h-full object-cover opacity-100 scale-100 transition-all duration-500 ease-in-out"
                      loading={(touchLayout ? idx === items.length : idx < 2) ? 'eager' : 'lazy'}
                      fetchPriority={(touchLayout ? idx === items.length : idx < 2) ? 'high' : 'low'}
                      decoding="async"
                    />

                    {/* Dress Image (Deferred until hover/touch/focus to avoid downloading 2x images on load) */}
                    {!touchLayout && revealedCards[item.id] && (
                      <img
                        src={resolveImage(item.dressImage, 600)}
                        onError={fallbackBrokenImage}
                        alt={`${item.category} gallery image`}
                        className="touch-product-desktop-image product-card-hover-image absolute inset-0 w-full h-full object-cover opacity-0 scale-100 transition-all duration-500 ease-in-out"
                        decoding="async"
                      />
                    )}
                    <TouchProductGallery images={item.images} alt={item.category} eager={touchLayout ? idx === items.length : idx < 2} priority={touchLayout && idx === items.length} fadeMs={500} firstImageOnly pressHoldImage={item.dressImage !== item.modelImage ? item.dressImage : undefined} />
                    {item.tag && <span className="mobile-image-product-badge touch-product-badge mobile-product-badge absolute top-2.5 left-2.5 z-10 px-2 py-0.5 text-[9px] font-bold tracking-wider rounded-xs uppercase shadow-xs bg-rose-700 text-white">{item.tag}</span>}

                    {/* Subtle 3D Glass Specular Sheen (Moves with cursor on hover) */}
                    <div
                      className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${
                        isHovered ? 'opacity-25' : 'opacity-0'
                      }`}
                      style={{
                        background: `radial-gradient(circle at ${(tilt.y * 5 + 50).toFixed(0)}% ${(tilt.x * -5 + 50).toFixed(0)}%, rgba(255,255,255,0.8) 0%, transparent 60%)`
                      }}
                    />

                    {/* Shop Now Button (Centered near the bottom of the image) */}
                    <div
                      className="mobile-new-arrivals-shop-now-wrap absolute bottom-2.5 inset-x-3 z-10 flex justify-center"
                    >
                      <span
                        className="mobile-new-arrivals-shop-now w-full max-w-[140px] py-2 bg-white/95 text-[#1a1a1a] hover:bg-black hover:text-white transition-all duration-300 ease-in-out text-[10px] font-semibold uppercase tracking-widest text-center shadow-md cursor-pointer border border-gray-100 active:scale-95 opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 pointer-events-none group-hover:pointer-events-auto"
                      >
                        Shop Now
                      </span>
                    </div>
                  </div>

                  {/* ================= 2. Details Below Image (Matches User Reference) ================= */}
                  <div className="mobile-new-arrival-card-details mt-3 flex flex-col items-start text-left">
                    {/* Designer Name (Bold Uppercase Sans-Serif) */}
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span className="min-w-0 truncate text-[12px] sm:text-[13px] font-bold text-[#1a1a1a] uppercase tracking-wider leading-tight">
                        {item.designer}
                      </span>
                      {item.tag && <span className="mobile-inline-product-badge shrink-0 rounded-sm bg-rose-700 px-1.5 py-0.5 text-[8px] font-bold tracking-wide text-white">{item.tag}</span>}
                    </div>

                    {/* Dress Title / Subtitle (Clean Serif) */}
                    <span className="text-[12px] sm:text-[13px] text-gray-600 font-serif line-clamp-1 mt-0.5">
                      {item.category}
                    </span>

                    {/* Price Row: Current Price + Strikethrough Original + Green Discount */}
                    {(item.price || item.originalPrice || item.discount) && <div className="flex items-center gap-2 mt-1">
                      {item.price && <span className="text-[13px] sm:text-[14px] font-bold text-[#1a1a1a]">{item.price}</span>}
                      {item.originalPrice && <span className="text-[11px] sm:text-[12px] text-gray-400 line-through">{item.originalPrice}</span>}
                      {item.discount && <span className="text-[11px] sm:text-[12px] font-semibold text-[#2e7d32]">({item.discount})</span>}
                    </div>}
                  </div>
                </Link>
              );
            })}
          </div>
          {touchLayout && items.length > 1 && (
            <div className="mobile-new-arrivals-dots mt-3 flex items-center justify-center gap-0 lg:hidden" role="group" aria-label="New Arrivals slides">
              {items.map((item, index) => (
                <button
                  key={`${item.id}-mobile-slide-dot`}
                  type="button"
                  aria-label={`Go to slide ${index + 1}`}
                  aria-current={activeSlide === index ? 'true' : undefined}
                  onClick={() => goToSlide(index)}
                  className="grid h-11 w-8 shrink-0 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5e1628]"
                >
                  <span className={`block h-[6px] rounded-full transition-[width,background-color] duration-250 ease-out ${activeSlide === index ? 'w-5 bg-[#5e1628]' : 'w-[6px] bg-[#d9cfc8]'}`} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
