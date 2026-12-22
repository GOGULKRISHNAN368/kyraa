import React, { useState, useEffect, useRef } from 'react';
import { API_BASE_URL } from '../services/apiConfig';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { resolveImage } from '../utils/resolveImage';
import './HeroBanner.css';

function getDesktopRawUrl(banner: any): string {
  return (banner?.image || banner?.desktopImage?.url || '').trim();
}

function getMobileRawUrl(banner: any): string {
  return (banner?.mobileImage?.url || banner?.mobileImage || banner?.image || banner?.desktopImage?.url || '').trim();
}

export const HeroBanner: React.FC = () => {
  const [banners, setBanners] = useState<any[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const bannersSignatureRef = useRef('');

  useEffect(() => {
    let active = true;
    const fetchBanners = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/banners`, { headers: { Accept: 'application/json' }, cache: 'no-store' });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const result = await response.json();
        if (!active) return;
        const next = Array.isArray(result.data) ? result.data.filter((banner: any) => getDesktopRawUrl(banner)) : [];
        // Warm the browser cache before the carousel switches to another image.
        // This prevents the hero from briefly showing an empty image while the
        // next admin banner is being fetched.
        next.forEach((banner: any) => {
          const desktop = resolveImage(getDesktopRawUrl(banner));
          const mobile = resolveImage(getMobileRawUrl(banner));
          if (desktop) { const image = new Image(); image.src = desktop; }
          if (mobile && mobile !== desktop) { const image = new Image(); image.src = mobile; }
        });

        const nextSignature = next.map((banner: any) => `${getDesktopRawUrl(banner)}|${getMobileRawUrl(banner)}|${banner.link || ''}|${banner.title || banner.name || ''}`).join('\n');
        if (bannersSignatureRef.current !== nextSignature) {
          bannersSignatureRef.current = nextSignature;
          setBanners(next);
          setCurrentSlide((index) => next.length ? Math.min(index, next.length - 1) : 0);
        }
      } catch (error) {
        if (!active) return;
        console.warn('[HeroBanner] Admin banners could not be loaded:', error);
      }
    };
    void fetchBanners();
    const timer = window.setInterval(() => { void fetchBanners(); }, 45000);
    return () => {
      active = false;
      window.clearInterval(timer);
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
  const desktopRawUrl = getDesktopRawUrl(current);
  const mobileRawUrl = getMobileRawUrl(current);

  const desktopSrc = resolveImage(desktopRawUrl);
  const mobileSrc = resolveImage(mobileRawUrl);
  const hasSeparateDesktopSource = Boolean(desktopRawUrl && desktopRawUrl !== mobileRawUrl);

  return (
    <section className="mobile-hero-banner relative w-full bg-white py-2 lg:py-4">
      {/* Container with rounded banner shape */}
      <div className="wrapperContainer">
        <div className="relative w-full rounded-2xl lg:rounded-3xl overflow-hidden shadow-xs group bg-neutral-900">
          <a href={current.link || '/collection/women/lehengas'} className="block relative w-full cursor-pointer">
            {/* Single responsive <picture> prevents downloading both desktop and mobile banners */}
            <picture className="block w-full">
              {hasSeparateDesktopSource && (
                <source
                  media="(min-width: 640px)"
                  srcSet={desktopSrc}
                />
              )}
              <img
                src={mobileSrc || desktopSrc}
                alt={current.title || current.name || 'Kyraa Fashions Banner'}
                className="mobile-hero-image block w-full object-cover aspect-[4/5] sm:aspect-[2.95/1] sm:max-h-[500px]"
                loading="eager"
                fetchPriority={currentSlide === 0 ? 'high' : undefined}
                decoding="async"
              />
            </picture>
          </a>

          {/* Left Chevron Navigation Button */}
          <button
            onClick={(e) => {
              e.preventDefault();
              prevSlide();
            }}
            aria-label="Previous Slide"
            className="mobile-hero-arrow-left absolute left-3 lg:left-5 top-1/2 -translate-y-1/2 w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center transition-all cursor-pointer z-20 backdrop-blur-xs shadow-md"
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
            className="mobile-hero-arrow-right absolute right-3 lg:right-5 top-1/2 -translate-y-1/2 w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center transition-all cursor-pointer z-20 backdrop-blur-xs shadow-md"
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
