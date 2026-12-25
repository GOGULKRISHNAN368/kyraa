import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Sparkles, Star } from 'lucide-react';
import { useHomepageCatalog } from '../services/homepageCatalog';
import { fallbackBrokenImage, resolveImage } from '../utils/resolveImage';
import { TouchProductGallery } from './common/TouchProductGallery';
import { FavoriteButton } from './FavoriteButton';
import { useTouchAutoSlide } from '../hooks/useTouchAutoSlide';
import { productPagePath } from '../utils/productRoute';

export interface BestSellerProduct {
  id: string;
  slug?: string;
  name: string;
  designer: string;
  category: string;
  categoryLabel: string;
  price: string;
  originalPrice: string;
  discount: string;
  rating: number;
  reviewsCount: number;
  tag: string;
  image: string;
  hoverImage: string;
  images: string[];
  description: string;
  sizes: string[];
  stock?: number;
  sizeStock?: { size: string; stock: number; defaultStock?: boolean }[];
}

type CategoryFilter = string;

export const BestSellers: React.FC = () => {
  const { products, categories } = useHomepageCatalog();
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [revealedHover, setRevealedHover] = useState<Record<string, boolean>>({});
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const filteredProducts = useMemo<BestSellerProduct[]>(() => products.filter((product) => product.tag?.trim().toUpperCase() === 'BESTSELLER').filter((product) => activeCategory === 'all' || product.category === activeCategory).map((product) => ({
    id: product.id, slug: product.slug, name: product.name, designer: product.designer || product.brand || 'KYRAA ATELIER', category: product.category,
    categoryLabel: categories.find((category) => category.slug === product.category)?.name || categories.find((category) => category.slug === product.category)?.title || product.category,
    price: product.price > 0 ? '₹' + product.price.toLocaleString('en-IN') : '',
    originalPrice: product.price > 0 && product.originalPrice > product.price ? '₹' + product.originalPrice.toLocaleString('en-IN') : '',
    discount: product.price > 0 && product.discountPercent > 0 ? product.discountPercent + '% off' : '',
    rating: product.rating, reviewsCount: product.reviewsCount, tag: product.tag || '', image: product.images[0], hoverImage: product.hoverImage || product.images[1] || '', images: [...new Set([product.images[0], product.hoverImage || product.images[1] || '', ...product.images].filter(Boolean))], description: product.description, sizes: product.sizes, stock: product.stock, sizeStock: product.sizeStock
  })), [activeCategory, categories, products]);
  const touchLayout = useTouchAutoSlide(scrollContainerRef, filteredProducts.length, undefined, filteredProducts.length > 1, true);
  const displayProducts = touchLayout ? [...filteredProducts, ...filteredProducts, ...filteredProducts] : filteredProducts;
  const revealHoverImage = (id: string) => setRevealedHover((prev) => prev[id] ? prev : { ...prev, [id]: true });
  const updateCenteredCard = useCallback(() => {
    const track = scrollContainerRef.current;
    if (!track || !touchLayout) return;
    const center = track.getBoundingClientRect().left + track.clientWidth / 2;
    let closest: Element | null = null;
    let closestDistance = Number.POSITIVE_INFINITY;
    Array.from(track.children).forEach((card) => {
      const rect = card.getBoundingClientRect();
      const distance = Math.abs(rect.left + rect.width / 2 - center);
      if (distance < closestDistance) {
        closest = card;
        closestDistance = distance;
      }
    });
    Array.from(track.children).forEach((card) => card.classList.toggle('mobile-best-seller-centered', card === closest));
  }, [touchLayout]);
  useEffect(() => {
    const track = scrollContainerRef.current;
    if (!track || !touchLayout) return;
    const frame = window.requestAnimationFrame(updateCenteredCard);
    track.addEventListener('scroll', updateCenteredCard, { passive: true });
    window.addEventListener('resize', updateCenteredCard);
    return () => {
      window.cancelAnimationFrame(frame);
      track.removeEventListener('scroll', updateCenteredCard);
      window.removeEventListener('resize', updateCenteredCard);
      Array.from(track.children).forEach((card) => card.classList.remove('mobile-best-seller-centered'));
    };
  }, [displayProducts.length, touchLayout, updateCenteredCard]);
  if (!filteredProducts.length) return null;


  const scroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    const cardWidth = scrollContainerRef.current.clientWidth >= 1024 ? 300 : 220;
    const scrollAmount = direction === 'left' ? -cardWidth * 2 : cardWidth * 2;
    scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  return (
    <section className="py-10 sm:py-14 lg:py-20 bg-white relative scroll-mt-24" id="best-sellers">
      <div className="wrapperContainer">
        
        {/* ================= 1. SECTION HEADER ================= */}
        <div className="text-center mb-6 sm:mb-8 lg:mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#b38e5d]/10 text-[#8c6b3e] rounded-full text-[11px] font-semibold tracking-wider uppercase mb-2.5">
            <Sparkles className="w-3 h-3 text-[#b38e5d]" />
            Most Coveted Styles
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#1a1a1a] font-normal tracking-tight">
            Best Sellers
          </h2>
          
          {/* Centered Diamond Accent Line */}
          <div className="relative flex items-center justify-center w-28 mx-auto mt-2.5 sm:mt-3">
            <div className="w-full h-px bg-gray-200" />
            <span className="absolute bg-white px-2 text-[#b38e5d] text-[10px]">
              &#9670;
            </span>
          </div>

          <p className="text-xs sm:text-sm text-gray-500 font-light mt-2.5 tracking-wide max-w-lg mx-auto">
            Discover the iconic silhouettes loved by thousands of women across the globe
          </p>

          {/* ================= 2. FILTER PILLS ================= */}
          <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap mt-6">
            {[
              { key: 'all', label: 'All Bestsellers' },
              ...categories.map((category) => ({ key: category.slug, label: category.name || category.title || category.slug }))
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveCategory(tab.key as CategoryFilter)}
                className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  activeCategory === tab.key
                    ? 'bg-[#1a1a1a] text-white shadow-xs'
                    : 'bg-gray-100/80 text-gray-700 hover:bg-gray-200/70'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* ================= 3. CAROUSEL WRAPPER WITH ARROWS ================= */}
        <div className="relative group/carousel">
          
          {/* Desktop & Mobile Left Arrow */}
          <button
            onClick={() => scroll('left')}
            aria-label="Previous best sellers"
            title="Previous"
            style={touchLayout ? { display: 'none' } : undefined}
            className="mobile-carousel-arrow absolute -left-3 sm:-left-4 lg:-left-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white text-gray-800 shadow-[0_4px_14px_rgba(0,0,0,0.15)] border border-gray-100 flex items-center justify-center hover:bg-black hover:text-white transition-all cursor-pointer active:scale-95 hover:scale-105"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          {/* Desktop & Mobile Right Arrow */}
          <button
            onClick={() => scroll('right')}
            aria-label="Next best sellers"
            title="Next"
            style={touchLayout ? { display: 'none' } : undefined}
            className="mobile-carousel-arrow absolute -right-3 sm:-right-4 lg:-right-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white text-gray-800 shadow-[0_4px_14px_rgba(0,0,0,0.15)] border border-gray-100 flex items-center justify-center hover:bg-black hover:text-white transition-all cursor-pointer active:scale-95 hover:scale-105"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          {/* Scrollable Track */}
          <div
            ref={scrollContainerRef}
            className="mobile-single-card-track mobile-best-sellers-track flex gap-3 sm:gap-4 lg:gap-6 overflow-x-auto scrollbar-none pb-4 px-1"
          >
            {displayProducts.map((product, idx) => {

              return (
                <Link
                  key={product.id}
                  to={productPagePath(product)}
                  onMouseEnter={() => revealHoverImage(product.id)}
                  className="mobile-touch-product-slide group flex-shrink-0 w-[170px] sm:w-[220px] lg:w-[270px] flex flex-col cursor-pointer select-none bg-white rounded-lg transition-transform duration-300"
                >
                  {/* Image Container with Fabric Detail Hover Swap */}
                  <div className="mobile-best-seller-card-image touch-product-gallery-host relative aspect-[3/4] bg-neutral-100 overflow-hidden rounded-xl border border-gray-100 shadow-xs group-hover:shadow-lg transition-all duration-500">
                    
                    {/* Primary Model Photo */}
                    <img
                      src={resolveImage(product.image, 600)}
                      onError={fallbackBrokenImage}
                      alt={product.name}
                      loading={idx < 2 ? 'eager' : 'lazy'}
                      fetchPriority={idx < 2 ? 'high' : 'low'}
                      decoding="async"
                      className="touch-product-desktop-image product-card-primary-image w-full h-full object-cover object-top transition-opacity duration-700 ease-out"
                    />

                    {/* Secondary Fabric/Cloth Zoom Photo on Hover (deferred until interaction) */}
                    {revealedHover[product.id] && (
                      <img
                        src={resolveImage(product.hoverImage, 600)}
                        onError={fallbackBrokenImage}
                        alt={`${product.name} gallery image`}
                        decoding="async"
                        className="touch-product-desktop-image product-card-hover-image absolute inset-0 w-full h-full object-cover object-top opacity-0 transition-all duration-700 ease-out"
                      />
                    )}
                    <TouchProductGallery images={product.images} alt={product.name} eager={idx < 2} firstImageOnly pressHoldImage={product.hoverImage || product.images[1]} />

                    {/* Tag / Badge */}
                    {product.tag && <div className="mobile-image-product-badge mobile-product-badge-wrap absolute top-2.5 left-2.5 z-10">
                      <span className={`mobile-product-badge px-2 py-0.5 text-[9px] sm:text-[10px] font-bold tracking-wider rounded-xs uppercase shadow-xs ${
                        product.tag === 'BESTSELLER'
                          ? 'bg-[#1a1a1a] text-white'
                          : product.tag === 'READY TO SHIP'
                          ? 'bg-emerald-800 text-white'
                          : product.tag === 'LIMITED EDITION'
                          ? 'bg-[#8c6b3e] text-white'
                          : 'bg-rose-700 text-white'
                      }`}>
                        {product.tag}
                      </span>
                    </div>}

                    {/* Wishlist Heart Icon */}
                    <FavoriteButton productId={product.id} className="absolute right-2.5 top-2.5 z-10 h-8 w-8" />

                    {/* Quick View Pill - Appears on Hover */}
                    <div className="absolute bottom-2.5 inset-x-3 flex justify-center transition-all duration-300 ease-out lg:opacity-0 lg:group-hover:opacity-100 lg:translate-y-1.5 lg:group-hover:translate-y-0 z-10">
                      <span
                        className="w-full max-w-[130px] py-1.5 bg-white/95 hover:bg-black hover:text-white text-gray-900 text-[10px] font-semibold uppercase tracking-widest shadow-xs hover:shadow-md transition-all rounded-xs border border-gray-200/80 cursor-pointer text-center"
                      >
                        Quick View
                      </span>
                    </div>
                  </div>

                  {/* Typography & Pricing */}
                  <div className="mobile-best-seller-card-details mt-2.5 sm:mt-3 flex flex-col flex-1">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span className="min-w-0 truncate text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                        {product.designer}
                      </span>
                      {product.tag && <span className="mobile-inline-product-badge shrink-0 rounded-sm bg-rose-700 px-1.5 py-0.5 text-[8px] font-bold tracking-wide text-white">{product.tag}</span>}
                    </div>
                    
                    <h3 className="text-xs sm:text-sm text-gray-900 font-medium mt-0.5 line-clamp-1 group-hover:text-[#b38e5d] transition-colors">
                      {product.name}
                    </h3>

                    {/* Rating */}
                    {product.reviewsCount > 0 && <div className="flex items-center gap-1 mt-1 text-[11px] text-amber-500">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span className="font-semibold text-gray-800 text-[11px]">{product.rating}</span>
                      <span className="text-gray-400 text-[10px]">({product.reviewsCount})</span>
                    </div>}

                    {/* Price with discount */}
                    {(product.price || product.originalPrice || product.discount) && <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5 sm:gap-2">
                      {product.price && <span className="text-xs sm:text-sm font-semibold text-gray-950">{product.price}</span>}
                      {product.originalPrice && <span className="text-[10px] sm:text-xs text-gray-400 line-through">{product.originalPrice}</span>}
                      {product.discount && <span className="text-[10px] font-semibold text-emerald-700">{product.discount}</span>}
                    </div>}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

      </div>

    </section>
  );
};

