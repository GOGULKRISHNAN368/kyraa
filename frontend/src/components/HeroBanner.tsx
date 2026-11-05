import React, { useState, useEffect } from 'react';
import { HERO_BANNERS } from '../data';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const HeroBanner: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? HERO_BANNERS.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev === HERO_BANNERS.length - 1 ? 0 : prev + 1));
  };

  useEffect(() => {
    const timer = setInterval(() => {
      nextSlide();
    }, 6000);
    return () => clearInterval(timer);
  }, [currentSlide]);

  if (!HERO_BANNERS.length) return null;

  const current = HERO_BANNERS[currentSlide];

  return (
    <section className="relative w-full bg-white py-2 lg:py-4">
      {/* Container with rounded banner shape */}
      <div className="wrapperContainer">
        <div className="relative w-full rounded-2xl lg:rounded-3xl overflow-hidden shadow-xs group bg-neutral-900">
          <a href={current.link} className="block relative w-full cursor-pointer">
            {/* Desktop Banner Image (The text is already beautifully designed inside the graphic) */}
            <img
              src={current.image}
              alt={current.title || 'Aza Fashions Banner'}
              className="hidden sm:block w-full object-cover aspect-[2.95/1] max-h-[500px]"
              loading="eager"
            />
            {/* Mobile Banner Image */}
            <img
              src={current.mobileImage || current.image}
              alt={current.title || 'Aza Fashions Banner'}
              className="block sm:hidden w-full object-cover aspect-[4/5]"
              loading="eager"
            />
          </a>

          {/* Left Chevron Navigation Button */}
          <button
            onClick={(e) => {
              e.preventDefault();
              prevSlide();
            }}
            aria-label="Previous Slide"
            className="absolute left-3 lg:left-5 top-1/2 -translate-y-1/2 w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center transition-all cursor-pointer z-20 backdrop-blur-xs shadow-md"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Right Chevron Navigation Button */}
          <button
            onClick={(e) => {
              e.preventDefault();
              nextSlide();
            }}
            aria-label="Next Slide"
            className="absolute right-3 lg:right-5 top-1/2 -translate-y-1/2 w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center transition-all cursor-pointer z-20 backdrop-blur-xs shadow-md"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Floating Edge Ribbon: "15% OFF + ₹1000 on Aza App" */}
      <div
        className="fixed right-0 top-1/2 -translate-y-1/2 z-40 bg-[#c04c36] hover:bg-[#a63f2c] text-white py-3 px-1 rounded-l-md shadow-xl cursor-pointer flex items-center gap-1.5 [writing-mode:vertical-rl] rotate-180 text-[10px] sm:text-[11px] font-semibold tracking-wider transition-transform hover:-translate-x-0.5"
        title="Download Aza App"
      >
        <span>15% OFF + ₹1000 on Aza App &lt;</span>
      </div>
    </section>
  );
};
