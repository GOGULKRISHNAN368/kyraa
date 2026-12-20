import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { productService } from '../services/productService';
import { optimizeCloudinaryUrl } from '../utils/cloudinaryImage';

interface NewArrivalItem {
  id: number;
  designer: string;
  category: string;
  price: string;
  originalPrice: string;
  discount: string;
  modelImage: string;
  dressImage: string;
  link: string;
}

const NEW_ARRIVALS_DATA: NewArrivalItem[] = [
  {
    id: 1,
    designer: 'Arjan Dugal',
    category: 'Embroidered Silk Couture Gown',
    price: '₹58,500',
    originalPrice: '₹65,000',
    discount: '10% off',
    modelImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869944/kyraastyle/new_arrivals/arjan_dugal_model.jpg',
    dressImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869943/kyraastyle/new_arrivals/arjan_dugal_dress.jpg',
    link: '/designers/arjan-dugal'
  },
  {
    id: 2,
    designer: 'Mahima Mahajan',
    category: 'Lilac Pastel Organza Gown',
    price: '₹48,000',
    originalPrice: '₹54,000',
    discount: '11% off',
    modelImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869949/kyraastyle/new_arrivals/mahima_mahajan_model.jpg',
    dressImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869948/kyraastyle/new_arrivals/mahima_mahajan_dress.jpg',
    link: '/designers/mahima-mahajan'
  },
  {
    id: 3,
    designer: 'Contrast By Parth',
    category: 'Amber Sunset Pleated Gown',
    price: '₹52,900',
    originalPrice: '₹60,000',
    discount: '12% off',
    modelImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869946/kyraastyle/new_arrivals/contrast_by_parth_model.jpg',
    dressImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869945/kyraastyle/new_arrivals/contrast_by_parth_dress.jpg',
    link: '/designers/contrast-by-parth'
  },
  {
    id: 4,
    designer: 'Varun Chakkilam',
    category: 'Ivory Champagne Bridal Gown',
    price: '₹1,25,000',
    originalPrice: '₹1,40,000',
    discount: '11% off',
    modelImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869956/kyraastyle/new_arrivals/varun_chakkilam_model.jpg',
    dressImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869955/kyraastyle/new_arrivals/varun_chakkilam_dress.jpg',
    link: '/designers/varun-chakkilam'
  },
  {
    id: 5,
    designer: 'Devnaagri',
    category: 'Royal Plum Velvet Embroidered Gown',
    price: '₹64,500',
    originalPrice: '₹72,000',
    discount: '10% off',
    modelImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869948/kyraastyle/new_arrivals/devnaagri_model.jpg',
    dressImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869947/kyraastyle/new_arrivals/devnaagri_dress.jpg',
    link: '/designers/devnaagri'
  },
  {
    id: 6,
    designer: 'Ridhi Mehra',
    category: 'Blush Rose Ruffled Chiffon Gown',
    price: '₹54,000',
    originalPrice: '₹60,000',
    discount: '10% off',
    modelImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869952/kyraastyle/new_arrivals/ridhi_mehra_model.jpg',
    dressImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869951/kyraastyle/new_arrivals/ridhi_mehra_dress.jpg',
    link: '/designers/ridhi-mehra'
  },
  {
    id: 7,
    designer: 'Tarun Tahiliani',
    category: 'Midnight Sapphire Corset Gown',
    price: '₹1,45,000',
    originalPrice: '₹1,65,000',
    discount: '12% off',
    modelImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869954/kyraastyle/new_arrivals/tarun_tahiliani_model.jpg',
    dressImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869953/kyraastyle/new_arrivals/tarun_tahiliani_dress.jpg',
    link: '/designers/tarun-tahiliani'
  },
  {
    id: 8,
    designer: 'Paulmi & Harsh',
    category: 'Emerald Scalloped Couture Gown',
    price: '₹46,200',
    originalPrice: '₹52,000',
    discount: '11% off',
    modelImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869944/kyraastyle/new_arrivals/arjan_dugal_model.jpg',
    dressImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869943/kyraastyle/new_arrivals/arjan_dugal_dress.jpg',
    link: '/designers/paulmi-harsh'
  }
];

export const NewArrivals: React.FC = () => {
  const [items, setItems] = useState<NewArrivalItem[]>(NEW_ARRIVALS_DATA);
  const [activeCard, setActiveCard] = useState<number | null>(null);
  const [revealedCards, setRevealedCards] = useState<Record<number, boolean>>({});
  const scrollRef = useRef<HTMLDivElement>(null);

  const revealCardDress = useCallback((id: number) => {
    setRevealedCards((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }, []);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const isAnimatingRef = useRef(false);

  // Sync with MongoDB New Arrivals
  useEffect(() => {
    let isMounted = true;
    productService.getNewArrivals().then((prods) => {
      if (isMounted && prods && prods.length > 0) {
        const mapped: NewArrivalItem[] = prods.map((p, idx) => ({
          id: idx + 1,
          designer: p.designer || p.brand || 'KYRAA ATELIER',
          category: p.name,
          price: `₹${p.price.toLocaleString('en-IN')}`,
          originalPrice: `₹${p.originalPrice.toLocaleString('en-IN')}`,
          discount: p.discountPercent > 0 ? `${p.discountPercent}% off` : '',
          modelImage: p.images[0] || '',
          dressImage: p.clothImage || p.hoverImage || p.images[1] || p.images[0] || '',
          link: `/product/${p.slug}`
        }));
        setItems(mapped);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Hover 3D tilt tracking for cursor
  const [hoveredCardId, setHoveredCardId] = useState<number | null>(null);
  const [tilt, setTilt] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Update 3D transforms for cards based on horizontal position in viewport
  const update3DTransforms = useCallback(() => {
    if (!scrollRef.current) return;
    const container = scrollRef.current;
    const containerRect = container.getBoundingClientRect();
    const containerCenter = containerRect.left + containerRect.width / 2;

    cardRefs.current.forEach((card, idx) => {
      if (!card) return;

      // Don't override tilt if actively hovered by cursor on desktop
      if (hoveredCardId === items[idx]?.id) {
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
    });

    const { scrollLeft, scrollWidth, clientWidth } = container;
    setCanScrollLeft(scrollLeft > 15);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 15);
  }, [hoveredCardId]);

  useEffect(() => {
    update3DTransforms();
    const current = scrollRef.current;
    if (current) {
      current.addEventListener('scroll', update3DTransforms, { passive: true });
      window.addEventListener('resize', update3DTransforms);
      return () => {
        current.removeEventListener('scroll', update3DTransforms);
        window.removeEventListener('resize', update3DTransforms);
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

  // 3D Tilt on mouse move
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>, id: number) => {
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

  return (
    <section className="py-8 lg:py-14 bg-white relative overflow-hidden">
      <div className="wrapperContainer">
        {/* Section Heading with Centered Diamond Accent Line */}
        <div className="text-center mb-7 lg:mb-10">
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
            className={`w-10 h-10 rounded-full bg-white shadow-xl text-gray-800 hover:text-black hover:bg-gray-50 flex items-center justify-center absolute -left-2 sm:-left-4 top-[35%] -translate-y-1/2 z-30 transition-all duration-300 cursor-pointer border border-gray-200 active:scale-90 ${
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
            className={`w-10 h-10 rounded-full bg-white shadow-xl text-gray-800 hover:text-black hover:bg-gray-50 flex items-center justify-center absolute -right-2 sm:-right-4 top-[35%] -translate-y-1/2 z-30 transition-all duration-300 cursor-pointer border border-gray-200 active:scale-90 ${
              canScrollRight ? 'opacity-100 hover:scale-110' : 'opacity-30 cursor-not-allowed'
            }`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Horizontally Scrollable 3D Track with Gentle Easing */}
          <div
            ref={scrollRef}
            className="flex gap-4 sm:gap-5 overflow-x-auto scrollbar-none py-6 px-3 [transform-style:preserve-3d]"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {items.map((item, idx) => {
              const isActive = activeCard === item.id;
              const isHovered = hoveredCardId === item.id;

              return (
                <div
                  key={item.id}
                  ref={(el) => { cardRefs.current[idx] = el; }}
                  className="group flex-none w-[220px] sm:w-[245px] md:w-[260px] lg:w-[252px] xl:w-[262px] flex flex-col cursor-pointer select-none transition-transform duration-700 cubic-bezier(0.16,1,0.3,1) will-change-transform"
                  style={
                    isHovered
                      ? {
                          transform: `perspective(1000px) rotateX(${tilt.x.toFixed(2)}deg) rotateY(${tilt.y.toFixed(2)}deg) translateZ(30px) scale(1.04)`,
                          zIndex: 25,
                          transition: 'transform 0.25s ease-out'
                        }
                      : {}
                  }
                  onClick={() => {
                    revealCardDress(item.id);
                    setActiveCard((prev) => (prev === item.id ? null : item.id));
                  }}
                  onMouseEnter={() => revealCardDress(item.id)}
                  onTouchStart={() => revealCardDress(item.id)}
                  onFocus={() => revealCardDress(item.id)}
                  onMouseMove={(e) => handleMouseMove(e, item.id)}
                  onMouseLeave={() => {
                    handleMouseLeave();
                    if (isActive) setActiveCard(null);
                  }}
                >
                  {/* ================= 1. Image Container (Clean 3D Card with Zero Text) ================= */}
                  <div className="relative aspect-[1/1.38] rounded-xl overflow-hidden bg-neutral-100 shadow-md group-hover:shadow-2xl transition-all duration-500 ease-out">
                    {/* Model Image (Visible by default) */}
                    <img
                      src={optimizeCloudinaryUrl(item.modelImage, 640)}
                      alt={`${item.designer} Model`}
                      className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-in-out ${
                        isActive
                          ? 'opacity-0 scale-95'
                          : 'opacity-100 scale-100 group-hover:opacity-0 group-hover:scale-105'
                      }`}
                      loading="lazy"
                      decoding="async"
                    />

                    {/* Dress Image (Deferred until hover/touch/focus to avoid downloading 2x images on load) */}
                    {revealedCards[item.id] && (
                      <img
                        src={optimizeCloudinaryUrl(item.dressImage, 640)}
                        alt={`${item.designer} Cloth`}
                        className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-in-out ${
                          isActive
                            ? 'opacity-100 scale-100'
                            : 'opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100'
                        }`}
                        decoding="async"
                      />
                    )}

                    {/* Subtle 3D Glass Specular Sheen (Moves with cursor on hover) */}
                    <div
                      className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${
                        isHovered ? 'opacity-25' : 'opacity-0'
                      }`}
                      style={{
                        background: `radial-gradient(circle at ${(tilt.y * 5 + 50).toFixed(0)}% ${(tilt.x * -5 + 50).toFixed(0)}%, rgba(255,255,255,0.8) 0%, transparent 60%)`
                      }}
                    />

                    {/* Shop Now Button (Appears on Hover / Touch at Bottom of Photo) */}
                    <div
                      className={`absolute bottom-3 inset-x-3 transition-all duration-300 ease-in-out ${
                        isActive
                          ? 'opacity-100 translate-y-0'
                          : 'opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 pointer-events-none group-hover:pointer-events-auto'
                      }`}
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          window.location.href = item.link;
                        }}
                        className="w-full py-2.5 px-3 bg-white text-[#1a1a1a] hover:bg-black hover:text-white transition-colors duration-200 text-xs font-semibold uppercase tracking-wider text-center shadow-lg cursor-pointer border border-gray-100 active:scale-95"
                      >
                        Shop Now
                      </button>
                    </div>
                  </div>

                  {/* ================= 2. Details Below Image (Matches User Reference) ================= */}
                  <div className="mt-3 flex flex-col items-start text-left">
                    {/* Designer Name (Bold Uppercase Sans-Serif) */}
                    <span className="text-[12px] sm:text-[13px] font-bold text-[#1a1a1a] uppercase tracking-wider leading-tight">
                      {item.designer}
                    </span>

                    {/* Dress Title / Subtitle (Clean Serif) */}
                    <span className="text-[12px] sm:text-[13px] text-gray-600 font-serif line-clamp-1 mt-0.5">
                      {item.category}
                    </span>

                    {/* Price Row: Current Price + Strikethrough Original + Green Discount */}
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[13px] sm:text-[14px] font-bold text-[#1a1a1a]">
                        {item.price}
                      </span>
                      <span className="text-[11px] sm:text-[12px] text-gray-400 line-through">
                        {item.originalPrice}
                      </span>
                      <span className="text-[11px] sm:text-[12px] font-semibold text-[#2e7d32]">
                        ({item.discount})
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
