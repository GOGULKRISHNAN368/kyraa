import React, { useState, useEffect, useRef } from 'react';
import { useHomepageCatalog } from '../services/homepageCatalog';
import { API_BASE_URL } from '../services/apiConfig';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { fallbackBrokenImage, imageSizes, imageSrcSet, resolveImage } from '../utils/resolveImage';
import './HeroBanner.css';

const getActiveCategoryPath = (categories: ReturnType<typeof useHomepageCatalog>['categories']) => {
  const active = categories
    .filter((category) => category.isActive !== false)
    .slice()
    .sort((a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0) || String(a.name || '').localeCompare(String(b.name || '')));
  const fallback = active.find((category) => Number(category.itemCount || 0) > 0) || active[0];
  return fallback ? `/collection/women/${fallback.slug}` : '/';
};

const resolveBannerLink = (value: unknown, categories: ReturnType<typeof useHomepageCatalog>['categories']) => {
  const link = typeof value === 'string' ? value.trim() : '';
  const pathMatch = link.match(/^\/collection\/women\/([^/?#]+)\/?$/i);
  const bareSlug = link && !link.includes('/') && !/^https?:/i.test(link) ? link : '';
  const slug = pathMatch?.[1] || (bareSlug && !['all', 'all-products', 'sale'].includes(bareSlug.toLowerCase()) ? bareSlug : '');
  if (!slug) return link || getActiveCategoryPath(categories);

  const active = categories.filter((category) => category.isActive !== false);
  const category = active.find((item) => item.slug.toLowerCase() === slug.toLowerCase());
  return category ? `/collection/women/${category.slug}` : getActiveCategoryPath(categories);
};

function getDesktopRawUrl(banner: any): string {
  const value = banner?.image || banner?.desktopImage?.url || '';
  return (typeof value === 'string' ? value : value?.url || '').trim();
}

function getMobileRawUrl(banner: any): string {
  const value = banner?.mobileImage?.url || banner?.mobileImage || banner?.image || banner?.desktopImage?.url || '';
  return (typeof value === 'string' ? value : value?.url || '').trim();
}

export const HeroBanner: React.FC = () => {
  const { banners: catalogBanners, categories } = useHomepageCatalog();
  const [banners, setBanners] = useState<any[]>(() => catalogBanners.filter((banner: any) => getDesktopRawUrl(banner)));
  const [currentSlide, setCurrentSlide] = useState(0);
  const bannersSignatureRef = useRef('');

  useEffect(() => {
        const next = catalogBanners.filter((banner: any) => getDesktopRawUrl(banner));
        const nextSignature = next.map((banner: any) => `${getDesktopRawUrl(banner)}|${getMobileRawUrl(banner)}|${banner.link || ''}|${banner.title || banner.name || ''}`).join('\n');
        if (bannersSignatureRef.current !== nextSignature) {
          bannersSignatureRef.current = nextSignature;
          setBanners(next);
          setCurrentSlide((index) => next.length ? Math.min(index, next.length - 1) : 0);
        }
  }, [catalogBanners]);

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

  if (!banners.length) return <FeaturedCouponTab />;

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
          <a href={resolveBannerLink(current.link, categories)} className="block relative w-full cursor-pointer">
            {/* Single responsive <picture> prevents downloading both desktop and mobile banners */}
            <picture className="block w-full">
              {hasSeparateDesktopSource && (
                <source
                  media="(min-width: 640px)"
                  srcSet={imageSrcSet(desktopRawUrl) || desktopSrc}
                  sizes="100vw"
                />
              )}
              <img
                src={mobileSrc || desktopSrc}
                srcSet={imageSrcSet(mobileRawUrl || desktopRawUrl)}
                sizes={imageSizes('100vw', '100vw')}
                width={1080}
                height={1350}
                alt={current.title || current.name || 'Kyraa Fashions Banner'}
                onError={fallbackBrokenImage}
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
            className="mobile-carousel-arrow mobile-hero-arrow-left absolute left-3 lg:left-5 top-1/2 -translate-y-1/2 w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center transition-all cursor-pointer z-20 backdrop-blur-xs shadow-md"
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
            className="mobile-carousel-arrow mobile-hero-arrow-right absolute right-3 lg:right-5 top-1/2 -translate-y-1/2 w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center transition-all cursor-pointer z-20 backdrop-blur-xs shadow-md"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <FeaturedCouponTab />
    </section>
  );
};

const FeaturedCouponTab: React.FC = () => {
  const [coupon, setCoupon] = useState<{ code: string; label: string; minPurchase: number; expiresAt: string } | null>(null);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    let active = true;
    const url = `${API_BASE_URL}/coupons/featured`;
    const load = async () => { try { const response = await fetch(url, { cache: 'no-store' }); if (!response.ok) { console.warn('[Homepage] Request failed', { url, status: response.status }); if (active) setCoupon(null); return; } const result = await response.json(); if (active) setCoupon(result.data || null); } catch { console.warn('[Homepage] Request failed', { url, status: 'network' }); if (active) setCoupon(null); } };
    void load(); const timer = window.setInterval(() => void load(), 60000); return () => { active = false; window.clearInterval(timer); };
  }, []);
  if (!coupon) return null;
  return <>
    <button type="button" onClick={() => { setOpen(true); setCopied(false); }} aria-label={`Featured offer ${coupon.label}, code ${coupon.code}`} className="fixed right-0 top-1/2 -translate-y-1/2 z-40 bg-[#c04c36] hover:bg-[#a63f2c] text-white py-3 px-1.5 rounded-l-md shadow-xl cursor-pointer flex items-center gap-1.5 [writing-mode:vertical-rl] rotate-180 text-[9px] sm:text-[11px] font-semibold tracking-wider transition-transform hover:-translate-x-0.5 min-h-11 max-h-[38vh]"><span>{coupon.label} · {coupon.code} ‹</span></button>
    {open && <div className="fixed right-3 top-1/2 z-50 w-[min(88vw,320px)] -translate-y-1/2 rounded-xl border border-[#eadbd2] bg-white p-4 text-left text-gray-900 shadow-2xl sm:right-5" role="dialog" aria-modal="true" aria-label="Featured coupon"><div className="flex items-start justify-between gap-3"><div><p className="text-xs uppercase tracking-wide text-gray-500">Featured offer</p><h3 className="mt-1 font-serif text-xl text-[#6B1D2F]">{coupon.label}</h3></div><button type="button" aria-label="Close offer" onClick={() => setOpen(false)} className="min-h-11 min-w-11 rounded-full border text-lg">×</button></div><p className="mt-3 text-sm">Use code <strong className="tracking-wide">{coupon.code}</strong></p><p className="mt-1 text-xs text-gray-500">Minimum purchase ₹{Number(coupon.minPurchase).toLocaleString('en-IN')}</p><p className="mt-1 text-xs text-gray-500">Valid until {new Date(coupon.expiresAt).toLocaleDateString('en-IN')}</p><button type="button" onClick={() => { void navigator.clipboard?.writeText(coupon.code); setCopied(true); }} className="mt-4 min-h-11 w-full rounded-lg bg-[#6B1D2F] px-4 text-sm font-semibold text-white">{copied ? 'Copied' : 'Copy code'}</button></div>}
  </>;
};
