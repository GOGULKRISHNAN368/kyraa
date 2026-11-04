import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface NewArrivalItem {
  id: number;
  designer: string;
  category: string;
  price: string;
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
    modelImage: '/images/new_arrivals/arjan_dugal_model.jpg',
    dressImage: '/images/new_arrivals/arjan_dugal_dress.jpg',
    link: '/designers/arjan-dugal'
  },
  {
    id: 2,
    designer: 'Mahima Mahajan',
    category: 'Lilac Pastel Organza Gown',
    price: '₹48,000',
    modelImage: '/images/new_arrivals/mahima_mahajan_model.jpg',
    dressImage: '/images/new_arrivals/mahima_mahajan_dress.jpg',
    link: '/designers/mahima-mahajan'
  },
  {
    id: 3,
    designer: 'Contrast By Parth',
    category: 'Amber Sunset Pleated Gown',
    price: '₹52,900',
    modelImage: '/images/new_arrivals/contrast_by_parth_model.jpg',
    dressImage: '/images/new_arrivals/contrast_by_parth_dress.jpg',
    link: '/designers/contrast-by-parth'
  },
  {
    id: 4,
    designer: 'Varun Chakkilam',
    category: 'Ivory Champagne Bridal Gown',
    price: '₹1,25,000',
    modelImage: '/images/new_arrivals/varun_chakkilam_model.jpg',
    dressImage: '/images/new_arrivals/varun_chakkilam_dress.jpg',
    link: '/designers/varun-chakkilam'
  },
  {
    id: 5,
    designer: 'Devnaagri',
    category: 'Royal Plum Velvet Embroidered Gown',
    price: '₹64,500',
    modelImage: '/images/new_arrivals/devnaagri_model.jpg',
    dressImage: '/images/new_arrivals/devnaagri_dress.jpg',
    link: '/designers/devnaagri'
  },
  {
    id: 6,
    designer: 'Ridhi Mehra',
    category: 'Blush Rose Ruffled Chiffon Gown',
    price: '₹54,000',
    modelImage: '/images/new_arrivals/ridhi_mehra_model.jpg',
    dressImage: '/images/new_arrivals/ridhi_mehra_dress.jpg',
    link: '/designers/ridhi-mehra'
  },
  {
    id: 7,
    designer: 'Tarun Tahiliani',
    category: 'Midnight Sapphire Corset Gown',
    price: '₹1,45,000',
    modelImage: '/images/new_arrivals/tarun_tahiliani_model.jpg',
    dressImage: '/images/new_arrivals/tarun_tahiliani_dress.jpg',
    link: '/designers/tarun-tahiliani'
  },
  {
    id: 8,
    designer: 'Paulmi & Harsh',
    category: 'Emerald Scalloped Couture Gown',
    price: '₹46,200',
    modelImage: '/images/new_arrivals/arjan_dugal_model.jpg',
    dressImage: '/images/new_arrivals/arjan_dugal_dress.jpg',
    link: '/designers/paulmi-harsh'
  }
];

export const NewArrivals: React.FC = () => {
  // Track active touch/tap card for mobile view
  const [activeCard, setActiveCard] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const toggleCard = (id: number) => {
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
        <div className="text-center mb-6 lg:mb-9">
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
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white shadow-lg text-gray-800 hover:text-black hover:bg-gray-50 flex items-center justify-center absolute -left-2 sm:-left-4 top-1/2 -translate-y-1/2 z-20 transition-all cursor-pointer border border-gray-200 ${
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
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white shadow-lg text-gray-800 hover:text-black hover:bg-gray-50 flex items-center justify-center absolute -right-2 sm:-right-4 top-1/2 -translate-y-1/2 z-20 transition-all cursor-pointer border border-gray-200 ${
              canScrollRight ? 'opacity-100 hover:scale-110' : 'opacity-30 cursor-not-allowed'
            }`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Horizontally Scrollable Card Track */}
          <div
            ref={scrollRef}
            className="flex gap-3.5 sm:gap-4.5 overflow-x-auto scroll-smooth scrollbar-none pb-4 pt-1 snap-x snap-mandatory"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {NEW_ARRIVALS_DATA.map((item) => {
              const isFlipped = activeCard === item.id;

              return (
                <div
                  key={item.id}
                  onClick={() => toggleCard(item.id)}
                  className="group relative flex-none w-[220px] sm:w-[245px] md:w-[260px] lg:w-[252px] xl:w-[262px] aspect-[1/1.42] rounded-2xl overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 bg-neutral-900 cursor-pointer select-none snap-start"
                >
                  {/* Model Image: High-res AI Editorial Portrait (Default) */}
                  <img
                    src={item.modelImage}
                    alt={`${item.designer} Model`}
                    className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-in-out ${
                      isFlipped
                        ? 'opacity-0 scale-95 pointer-events-none'
                        : 'opacity-100 scale-100 group-hover:opacity-0 group-hover:scale-105'
                    }`}
                    loading="lazy"
                  />

                  {/* Dress Image: Isolated Cloth View (On Hover or Touch) */}
                  <img
                    src={item.dressImage}
                    alt={`${item.designer} Dress Only`}
                    className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-in-out ${
                      isFlipped
                        ? 'opacity-100 scale-100'
                        : 'opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100'
                    }`}
                    loading="lazy"
                  />

                  {/* Dark gradient for clean legibility without any overlapping artifacts */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent pointer-events-none" />

                  {/* Designer & Dress Info + Shop Button at Bottom */}
                  <div className="absolute bottom-3.5 inset-x-0 px-3 z-10 flex flex-col items-center text-center">
                    {/* Clean Designer Name (No overlap) */}
                    <h3 className="font-serif text-base lg:text-lg text-white font-normal tracking-wide drop-shadow-md">
                      {item.designer}
                    </h3>

                    {/* Dress Category & Price */}
                    <p className="text-[11px] text-[#e8d5b5] font-light tracking-wider uppercase mt-0.5 line-clamp-1 drop-shadow-xs">
                      {item.category}
                    </p>
                    <p className="text-xs text-white/90 font-medium mt-0.5 drop-shadow-xs">
                      {item.price}
                    </p>

                    {/* Luxury Shop Now Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        window.location.href = item.link;
                      }}
                      className="mt-2.5 w-[85%] py-1.5 px-3 bg-white/95 hover:bg-[#b38e5d] text-[#1a1a1a] hover:text-white rounded-full text-[11px] font-semibold uppercase tracking-wider transition-all duration-300 shadow-md flex items-center justify-center gap-1.5 cursor-pointer transform hover:scale-105 active:scale-95"
                    >
                      <span>Shop Now</span>
                      <span className="text-xs transition-transform group-hover:translate-x-0.5">&rarr;</span>
                    </button>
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
