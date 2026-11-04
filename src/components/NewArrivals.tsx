import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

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
    modelImage: '/images/new_arrivals/arjan_dugal_model.jpg',
    dressImage: '/images/new_arrivals/arjan_dugal_dress.jpg',
    link: '/designers/arjan-dugal'
  },
  {
    id: 2,
    designer: 'Mahima Mahajan',
    category: 'Lilac Pastel Organza Gown',
    price: '₹48,000',
    originalPrice: '₹54,000',
    discount: '11% off',
    modelImage: '/images/new_arrivals/mahima_mahajan_model.jpg',
    dressImage: '/images/new_arrivals/mahima_mahajan_dress.jpg',
    link: '/designers/mahima-mahajan'
  },
  {
    id: 3,
    designer: 'Contrast By Parth',
    category: 'Amber Sunset Pleated Gown',
    price: '₹52,900',
    originalPrice: '₹60,000',
    discount: '12% off',
    modelImage: '/images/new_arrivals/contrast_by_parth_model.jpg',
    dressImage: '/images/new_arrivals/contrast_by_parth_dress.jpg',
    link: '/designers/contrast-by-parth'
  },
  {
    id: 4,
    designer: 'Varun Chakkilam',
    category: 'Ivory Champagne Bridal Gown',
    price: '₹1,25,000',
    originalPrice: '₹1,40,000',
    discount: '11% off',
    modelImage: '/images/new_arrivals/varun_chakkilam_model.jpg',
    dressImage: '/images/new_arrivals/varun_chakkilam_dress.jpg',
    link: '/designers/varun-chakkilam'
  },
  {
    id: 5,
    designer: 'Devnaagri',
    category: 'Royal Plum Velvet Embroidered Gown',
    price: '₹64,500',
    originalPrice: '₹72,000',
    discount: '10% off',
    modelImage: '/images/new_arrivals/devnaagri_model.jpg',
    dressImage: '/images/new_arrivals/devnaagri_dress.jpg',
    link: '/designers/devnaagri'
  },
  {
    id: 6,
    designer: 'Ridhi Mehra',
    category: 'Blush Rose Ruffled Chiffon Gown',
    price: '₹54,000',
    originalPrice: '₹60,000',
    discount: '10% off',
    modelImage: '/images/new_arrivals/ridhi_mehra_model.jpg',
    dressImage: '/images/new_arrivals/ridhi_mehra_dress.jpg',
    link: '/designers/ridhi-mehra'
  },
  {
    id: 7,
    designer: 'Tarun Tahiliani',
    category: 'Midnight Sapphire Corset Gown',
    price: '₹1,45,000',
    originalPrice: '₹1,65,000',
    discount: '12% off',
    modelImage: '/images/new_arrivals/tarun_tahiliani_model.jpg',
    dressImage: '/images/new_arrivals/tarun_tahiliani_dress.jpg',
    link: '/designers/tarun-tahiliani'
  },
  {
    id: 8,
    designer: 'Paulmi & Harsh',
    category: 'Emerald Scalloped Couture Gown',
    price: '₹46,200',
    originalPrice: '₹52,000',
    discount: '11% off',
    modelImage: '/images/new_arrivals/arjan_dugal_model.jpg',
    dressImage: '/images/new_arrivals/arjan_dugal_dress.jpg',
    link: '/designers/paulmi-harsh'
  }
];

export const NewArrivals: React.FC = () => {
  // Track active touch/tap card on mobile/touch devices
  const [activeCard, setActiveCard] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Toggle active card on touch/tap
  const handleCardClick = (id: number) => {
    setActiveCard((prev) => (prev === id ? null : id));
  };

  const checkScrollState = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 15);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 15);
    }
  };

  useEffect(() => {
    checkScrollState();
    const current = scrollRef.current;
    if (current) {
      current.addEventListener('scroll', checkScrollState, { passive: true });
      window.addEventListener('resize', checkScrollState);
      return () => {
        current.removeEventListener('scroll', checkScrollState);
        window.removeEventListener('resize', checkScrollState);
      };
    }
  }, []);

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 300 * (direction === 'left' ? -1 : 1);
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <section className="py-8 lg:py-14 bg-white relative">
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

        {/* Carousel Slider Container */}
        <div className="relative group/carousel max-w-[1360px] mx-auto px-1">
          {/* Left Arrow Button */}
          <button
            onClick={() => handleScroll('left')}
            aria-label="Previous dresses"
            disabled={!canScrollLeft}
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white shadow-lg text-gray-800 hover:text-black hover:bg-gray-50 flex items-center justify-center absolute -left-2 sm:-left-4 top-[35%] -translate-y-1/2 z-20 transition-all cursor-pointer border border-gray-200 ${
              canScrollLeft ? 'opacity-100 hover:scale-110' : 'opacity-30 cursor-not-allowed'
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Right Arrow Button */}
          <button
            onClick={() => handleScroll('right')}
            aria-label="Next dresses"
            disabled={!canScrollRight}
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white shadow-lg text-gray-800 hover:text-black hover:bg-gray-50 flex items-center justify-center absolute -right-2 sm:-right-4 top-[35%] -translate-y-1/2 z-20 transition-all cursor-pointer border border-gray-200 ${
              canScrollRight ? 'opacity-100 hover:scale-110' : 'opacity-30 cursor-not-allowed'
            }`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Horizontally Scrollable Track */}
          <div
            ref={scrollRef}
            className="flex gap-4 sm:gap-5 overflow-x-auto scroll-smooth scrollbar-none pb-4 pt-1 snap-x snap-mandatory"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {NEW_ARRIVALS_DATA.map((item) => {
              const isActive = activeCard === item.id;

              return (
                <div
                  key={item.id}
                  className="group flex-none w-[220px] sm:w-[245px] md:w-[260px] lg:w-[252px] xl:w-[262px] flex flex-col snap-start cursor-pointer select-none"
                  onClick={() => handleCardClick(item.id)}
                  onMouseLeave={() => {
                    // When mouse leaves card, deactivate touch state
                    if (isActive) setActiveCard(null);
                  }}
                >
                  {/* ================= 1. Image Container (Clean, no text inside) ================= */}
                  <div className="relative aspect-[1/1.38] rounded-xl overflow-hidden bg-neutral-100 shadow-xs group-hover:shadow-lg transition-all duration-300">
                    {/* Model Image: High-res AI Editorial Portrait (Visible by default) */}
                    <img
                      src={item.modelImage}
                      alt={`${item.designer} Model`}
                      className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-in-out ${
                        isActive
                          ? 'opacity-0 scale-95'
                          : 'opacity-100 scale-100 group-hover:opacity-0 group-hover:scale-105'
                      }`}
                      loading="lazy"
                    />

                    {/* Dress Image: Isolated Cloth View (Visible on Hover or Touch) */}
                    <img
                      src={item.dressImage}
                      alt={`${item.designer} Cloth`}
                      className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-in-out ${
                        isActive
                          ? 'opacity-100 scale-100'
                          : 'opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100'
                      }`}
                      loading="lazy"
                    />

                    {/* Quick View / Shop Now Button Inside Image at the Bottom (Matches Reference) */}
                    {/* Only displayed on hover or when touched; hides when touch/hover leaves */}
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
                        className="w-full py-2.5 px-3 bg-white text-[#1a1a1a] hover:bg-black hover:text-white transition-colors duration-200 text-xs font-semibold uppercase tracking-wider text-center shadow-md cursor-pointer border border-gray-100"
                      >
                        Shop Now
                      </button>
                    </div>
                  </div>

                  {/* ================= 2. Details Below Image (Matches User Screenshot) ================= */}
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
