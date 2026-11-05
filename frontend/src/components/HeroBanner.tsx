import React, { useState, useEffect } from 'react';
import { HERO_BANNERS } from '../data';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const HeroBanner: React.FC = () => {
  const [banners, setBanners] = useState<any[]>(HERO_BANNERS);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Dynamic fetch from backend MongoDB Atlas
  useEffect(() => {
    let isMounted = true;
    fetch(`${API_BASE_URL}/banners`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (isMounted && json.success && Array.isArray(json.data) && json.data.length > 0) {
          setBanners(json.data);
        }
      })
      .catch((err) => {
        console.warn('[HeroBanner] Live banners fetch error, using local fallback:', err);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? banners.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev === banners.length - 1 ? 0 : prev + 1));
  };

  useEffect(() => {
    if (!banners.length) return;
    const timer = setInterval(() => {
      nextSlide();
    }, 6000);
    return () => clearInterval(timer);
  }, [currentSlide, banners.length]);

  if (!banners.length) return null;

  const current = banners[currentSlide] || banners[0];

  return (
    <section className="relative w-full bg-white py-2 lg:py-4">
      {/* Container with rounded banner shape */}
      <div className="wrapperContainer">
        <div className="relative w-full rounded-2xl lg:rounded-3xl overflow-hidden shadow-xs group bg-neutral-900">
          <a href={current.link || '/collection/women/lehengas'} className="block relative w-full cursor-pointer">
            {/* Desktop Banner Image (The text is already beautifully designed inside the graphic) */}
            <img
              src={current.image || current.desktopImage?.url}
              alt={current.title || current.name || 'Kyraa Fashions Banner'}
              className="hidden sm:block w-full object-cover aspect-[2.95/1] max-h-[500px]"
              loading="eager"
            />
            {/* Mobile Banner Image */}
            <img
              src={current.mobileImage?.url || current.mobileImage || current.image}
              alt={current.title || current.name || 'Kyraa Fashions Banner'}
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

      {/* Floating Edge Ribbon: "15% OFF + ₹1000 on Kyraastyle App" */}
      <div
        className="fixed right-0 top-1/2 -translate-y-1/2 z-40 bg-[#c04c36] hover:bg-[#a63f2c] text-white py-3 px-1 rounded-l-md shadow-xl cursor-pointer flex items-center gap-1.5 [writing-mode:vertical-rl] rotate-180 text-[10px] sm:text-[11px] font-semibold tracking-wider transition-transform hover:-translate-x-0.5"
        title="Download App"
      >
        <span>15% OFF + ₹1000 on App &lt;</span>
      </div>
    </section>
  );
};
