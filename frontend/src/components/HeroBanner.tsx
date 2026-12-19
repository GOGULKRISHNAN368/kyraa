import React, { useState, useEffect, useRef } from 'react';
import { HERO_BANNERS } from '../data';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  buildCloudinarySrcSet,
  isCloudinaryUrl,
  optimizeCloudinaryUrl
} from '../utils/cloudinaryImage';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const BANNERS_CACHE_KEY = 'kyraa_hero_banners_v1';

// Matches wrapperContainer width (max 1440px with responsive horizontal padding)
const DESKTOP_BANNER_WIDTHS = [768, 1024, 1280, 1440, 1920];
const DESKTOP_BANNER_SIZES =
  '(min-width: 1440px) 1312px, (min-width: 1024px) calc(100vw - 80px), calc(100vw - 32px)';

// Matches mobile aspect-[4/5] container inside wrapperContainer (px-4)
const MOBILE_BANNER_WIDTHS = [420, 640, 828, 1080, 1280];
const MOBILE_BANNER_SIZES = 'calc(100vw - 32px)';

function getDesktopRawUrl(banner: any): string {
  return (banner?.image || banner?.desktopImage?.url || '').trim();
}

function getMobileRawUrl(banner: any): string {
  return (banner?.mobileImage?.url || banner?.mobileImage || banner?.image || banner?.desktopImage?.url || '').trim();
}

function readCachedBanners(): any[] | null {
  try {
    const raw = sessionStorage.getItem(BANNERS_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function writeCachedBanners(banners: any[]) {
  try {
    sessionStorage.setItem(BANNERS_CACHE_KEY, JSON.stringify(banners));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

function areBannerListsEquivalent(a: any[], b: any[]): boolean {
  if (a.length !== b.length) return false;
  return a.every(
    (item, idx) =>
      getDesktopRawUrl(item) === getDesktopRawUrl(b[idx]) &&
      getMobileRawUrl(item) === getMobileRawUrl(b[idx]) &&
      (item?.link || '') === (b[idx]?.link || '')
  );
}

export const HeroBanner: React.FC = () => {
  // Initialize with HERO_BANNERS on both server and first client render to avoid hydration mismatches.
  const [banners, setBanners] = useState<any[]>(HERO_BANNERS);
  const [currentSlide, setCurrentSlide] = useState(0);
  const bannersRef = useRef<any[]>(banners);
  bannersRef.current = banners;

  const applyLiveBanners = (nextBanners: any[], isMountedRef: { current: boolean }) => {
    const prevBanners = bannersRef.current;
    if (areBannerListsEquivalent(prevBanners, nextBanners)) {
      return;
    }

    const isDesktop =
      typeof window !== 'undefined' && window.matchMedia('(min-width: 640px)').matches;
    const activePrevRawUrl = isDesktop
      ? getDesktopRawUrl(prevBanners[0])
      : getMobileRawUrl(prevBanners[0]);
    const activeNextRawUrl = isDesktop
      ? getDesktopRawUrl(nextBanners[0])
      : getMobileRawUrl(nextBanners[0]);

    // If the visible first slide image changed, preload it offscreen before swapping
    // so the hero never flashes blank while downloading the live asset.
    if (activeNextRawUrl && activeNextRawUrl !== activePrevRawUrl) {
      const preloader = new Image();
      if (isCloudinaryUrl(activeNextRawUrl)) {
        preloader.sizes = isDesktop ? DESKTOP_BANNER_SIZES : MOBILE_BANNER_SIZES;
        const widths = isDesktop ? DESKTOP_BANNER_WIDTHS : MOBILE_BANNER_WIDTHS;
        const srcSet = buildCloudinarySrcSet(activeNextRawUrl, widths);
        if (srcSet) preloader.srcset = srcSet;
        preloader.src = optimizeCloudinaryUrl(activeNextRawUrl, isDesktop ? 1440 : 828);
      } else {
        preloader.src = activeNextRawUrl;
      }
      preloader.onload = () => {
        if (isMountedRef.current) setBanners(nextBanners);
      };
      preloader.onerror = () => {
        // Keep current working banner visible if live image fails to load
      };
      return;
    }

    setBanners(nextBanners);
  };

  // Apply cached session banners after hydration, then sync live banners from backend MongoDB Atlas
  useEffect(() => {
    const isMountedRef = { current: true };
    const controller = new AbortController();

    const cached = readCachedBanners();
    if (cached) {
      applyLiveBanners(cached, isMountedRef);
    }

    fetch(`${API_BASE_URL}/banners`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (!isMountedRef.current || !json.success || !Array.isArray(json.data) || json.data.length === 0) {
          return;
        }

        const nextBanners = json.data;
        writeCachedBanners(nextBanners);
        applyLiveBanners(nextBanners, isMountedRef);
      })
      .catch((err) => {
        if (err?.name !== 'AbortError') {
          console.warn('[HeroBanner] Live banners fetch error, using local fallback:', err);
        }
      });

    return () => {
      isMountedRef.current = false;
      controller.abort();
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

  const desktopSrc = optimizeCloudinaryUrl(desktopRawUrl, 1440);
  const desktopSrcSet = buildCloudinarySrcSet(desktopRawUrl, DESKTOP_BANNER_WIDTHS);

  const mobileSrc = optimizeCloudinaryUrl(mobileRawUrl, 828);
  const mobileSrcSet = buildCloudinarySrcSet(mobileRawUrl, MOBILE_BANNER_WIDTHS);

  const hasSeparateDesktopSource = Boolean(desktopSrc) && desktopSrc !== mobileSrc;

  return (
    <section className="relative w-full bg-white py-2 lg:py-4">
      {/* Container with rounded banner shape */}
      <div className="wrapperContainer">
        <div className="relative w-full rounded-2xl lg:rounded-3xl overflow-hidden shadow-xs group bg-neutral-900">
          <a href={current.link || '/collection/women/lehengas'} className="block relative w-full cursor-pointer">
            {/* Single responsive <picture> prevents downloading both desktop and mobile banners */}
            <picture className="block w-full">
              {hasSeparateDesktopSource && (
                <source
                  media="(min-width: 640px)"
                  srcSet={desktopSrcSet || desktopSrc}
                  sizes={desktopSrcSet ? DESKTOP_BANNER_SIZES : undefined}
                />
              )}
              <img
                src={mobileSrc || desktopSrc}
                srcSet={mobileSrcSet}
                sizes={mobileSrcSet ? MOBILE_BANNER_SIZES : undefined}
                alt={current.title || current.name || 'Kyraa Fashions Banner'}
                className="block w-full object-cover aspect-[4/5] sm:aspect-[2.95/1] sm:max-h-[500px]"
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
