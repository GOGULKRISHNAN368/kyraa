import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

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
    category: 'Embroidered Silk Gown',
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
  }
];

export const NewArrivals: React.FC = () => {
  // Track active touch/tap state for mobile and click toggle
  const [activeCard, setActiveCard] = useState<number | null>(null);

  const toggleCard = (id: number) => {
    setActiveCard((prev) => (prev === id ? null : id));
  };

  return (
    <section className="py-8 lg:py-14 bg-white">
      <div className="wrapperContainer">
        {/* Section Heading with Centered Diamond Accent Line (matching reference) */}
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

        {/* 5-Card Slider Container */}
        <div className="relative max-w-[1320px] mx-auto">
          {/* Desktop & Mobile Grid / Scrollable Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 lg:gap-4.5">
            {NEW_ARRIVALS_DATA.map((item) => {
              const isFlipped = activeCard === item.id;

              return (
                <div
                  key={item.id}
                  onClick={() => toggleCard(item.id)}
                  className="group relative aspect-[1/1.42] rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 bg-neutral-900 cursor-pointer select-none"
                >
                  {/* Model Image (Displayed First) */}
                  <img
                    src={item.modelImage}
                    alt={`${item.designer} Model`}
                    className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-in-out ${
                      isFlipped
                        ? 'opacity-0 scale-95'
                        : 'opacity-100 scale-100 group-hover:opacity-0 group-hover:scale-105'
                    }`}
                    loading="lazy"
                  />

                  {/* Dress Image (Displayed On Touch / Hover) */}
                  <img
                    src={item.dressImage}
                    alt={`${item.designer} Dress Detail`}
                    className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-in-out ${
                      isFlipped
                        ? 'opacity-100 scale-100'
                        : 'opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100'
                    }`}
                    loading="lazy"
                  />

                  {/* Gradient shadow overlay for text legibility */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />

                  {/* Interactive Status Pill (Shows when dress is active) */}
                  <div className="absolute top-3 right-3 z-10 transition-opacity">
                    <span
                      className={`text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full font-medium transition-all ${
                        isFlipped
                          ? 'bg-[#b38e5d] text-white shadow-xs'
                          : 'bg-black/40 text-white/90 group-hover:bg-[#b38e5d] group-hover:text-white'
                      }`}
                    >
                      <span className="hidden group-hover:inline">Dress View</span>
                      <span className="group-hover:hidden">{isFlipped ? 'Dress View' : 'Model'}</span>
                    </span>
                  </div>

                  {/* Designer Label at the Bottom Center (exact serif styling from reference) */}
                  <div className="absolute bottom-3 inset-x-0 text-center px-2 z-10 pointer-events-none">
                    <h3 className="font-serif text-sm lg:text-base text-white tracking-wide font-normal drop-shadow-md">
                      {item.designer}
                    </h3>
                    <p className="text-[10px] text-white/80 font-light mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      {item.price}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Left Arrow Button (matching reference) */}
          <button
            onClick={() => {}}
            aria-label="Previous"
            className="hidden lg:flex w-8 h-8 rounded-full bg-white shadow-md text-gray-700 hover:text-black hover:bg-gray-50 items-center justify-center absolute -left-4 top-1/2 -translate-y-1/2 z-20 transition-all cursor-pointer border border-gray-100"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Right Arrow Button */}
          <button
            onClick={() => {}}
            aria-label="Next"
            className="hidden lg:flex w-8 h-8 rounded-full bg-white shadow-md text-gray-700 hover:text-black hover:bg-gray-50 items-center justify-center absolute -right-4 top-1/2 -translate-y-1/2 z-20 transition-all cursor-pointer border border-gray-100"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
