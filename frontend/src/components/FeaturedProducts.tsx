import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { interleaveProductsByCategory, useHomepageCatalog } from '../services/homepageCatalog';

import { Heart } from 'lucide-react';
import { optimizeCloudinaryUrl } from '../utils/cloudinaryImage';
import { TouchProductGallery } from './common/TouchProductGallery';

export const FeaturedProducts: React.FC = () => {
  const { products, categories } = useHomepageCatalog();
  const items = interleaveProductsByCategory(products, categories, 8, (product) => Boolean(product.collections?.isFeatured || product.collections?.isBestSeller || ['BESTSELLER', 'TRENDING'].includes(product.tag?.toUpperCase() || '')));
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});
  const [revealedHover, setRevealedHover] = useState<Record<string, boolean>>({});

  const revealHoverImage = (id: string) => {
    setRevealedHover((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  if (!items.length) return null;

  const toggleWishlist = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setWishlist((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section className="py-8 sm:py-12 lg:py-16 bg-white relative overflow-hidden scroll-mt-28" id="featured-designs">
      <div className="wrapperContainer">
        
        {/* ================= 1. CENTERED SECTION HEADING ================= */}
        <div className="text-center mb-7 sm:mb-9 lg:mb-12">
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-[#1a1a1a] font-normal tracking-wide">
            Featured Designs
          </h2>
          
          {/* Centered Diamond Accent Line */}
          <div className="relative flex items-center justify-center w-28 mx-auto mt-2 sm:mt-2.5">
            <div className="w-full h-px bg-gray-300" />
            <span className="absolute bg-white px-2 text-[#b38e5d] text-[10px]">
              &#9670;
            </span>
          </div>

          <p className="text-xs sm:text-sm text-gray-500 font-light mt-2 sm:mt-2.5 tracking-wide max-w-md mx-auto">
            Your celebration, exquisitely curated with unique handcrafted couture silhouettes
          </p>
        </div>

        {/* ================= 2. SAME DESIGN ON MOBILE & DESKTOP (UNIFIED LUXURY CARDS) ================= */}
        {/* 2 columns on mobile, 3 on tablet, 4 on desktop */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          {items.slice(0, 8).map((product, idx) => {
            const isWishlisted = !!wishlist[product.id];

            return (
              <Link
                key={product.id}
                to={`/product/${product.slug}`}
                onMouseEnter={() => revealHoverImage(product.id)}
                onTouchStart={() => revealHoverImage(product.id)}
                onFocus={() => revealHoverImage(product.id)}
                className={`group flex-col cursor-pointer select-none transition-transform hover:-translate-y-1 ${
                  idx >= 4 ? 'hidden md:flex' : 'flex'
                }`}
              >
                {/* Product Image Container (Consistent 3:4 Aspect Ratio) */}
                <div className="touch-product-gallery-host relative aspect-[3/4] bg-neutral-100 overflow-hidden rounded-xl border border-gray-100 shadow-xs group-hover:shadow-xl transition-all duration-500">
                  <img
                    src={optimizeCloudinaryUrl(product.images[0], 600)}
                    alt={product.name}
                    loading="lazy"
                    decoding="async"
                    className={`touch-product-desktop-image w-full h-full object-cover object-top transition-all duration-700 ease-out ${
                      product.images[1] ? 'group-hover:opacity-0' : 'group-hover:scale-104'
                    }`}
                  />

                  {product.images[1] && revealedHover[product.id] && (
                    <img
                      src={optimizeCloudinaryUrl(product.images[1], 600)}
                      alt={`${product.name} gallery image`}
                      decoding="async"
                      className="touch-product-desktop-image absolute inset-0 w-full h-full object-cover object-top opacity-0 group-hover:opacity-100 group-hover:scale-104 transition-all duration-700 ease-out"
                    />
                  )}

                  <TouchProductGallery images={product.images} alt={product.name} eager={idx === 0} />
                  {product.tag && <span className="mobile-product-badge absolute top-2.5 left-2.5 z-10 px-2 py-0.5 text-[9px] sm:text-[10px] font-bold tracking-wider rounded-xs uppercase shadow-xs bg-rose-700 text-white">{product.tag}</span>}
                  {/* Wishlist Heart Icon */}
                  <button
                    aria-label="Add to wishlist"
                    onClick={(e) => toggleWishlist(product.id, e)}
                    className="absolute top-2 sm:top-2.5 right-2 sm:right-2.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/85 hover:bg-white flex items-center justify-center text-gray-700 hover:text-red-500 transition-all shadow-xs z-10 cursor-pointer active:scale-90"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-colors ${
                        isWishlisted ? 'fill-red-500 text-red-500' : 'text-gray-600'
                      }`}
                    />
                  </button>

                  {/* Quick View Button - Navigates directly to that particular dress in that category */}
                  <div className="absolute bottom-2 sm:bottom-2.5 inset-x-3 sm:inset-x-5 flex justify-center transition-all duration-300 ease-out lg:opacity-0 lg:group-hover:opacity-100 lg:translate-y-1.5 lg:group-hover:translate-y-0 z-10">
                    <span
                      className="w-full max-w-[124px] sm:max-w-[140px] py-1.5 sm:py-2 bg-white/95 hover:bg-black hover:text-white text-gray-900 text-[9px] sm:text-[10px] font-semibold uppercase tracking-widest shadow-xs hover:shadow-md transition-all rounded-xs border border-gray-200/80 cursor-pointer text-center inline-block"
                    >
                      Quick View
                    </span>
                  </div>
                </div>

                {/* Product Typography & Pricing */}
                <div className="mt-2.5 sm:mt-3 flex flex-col flex-1">
                  <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#1a1a1a] line-clamp-1">
                    {product.designer}
                  </span>
                  
                  <h3 className="text-xs sm:text-[13px] text-gray-600 font-light font-serif mt-0.5 line-clamp-1">
                    {product.name}
                  </h3>

                  {(product.price > 0 || (product.price > 0 && product.originalPrice > product.price)) && <div className="mt-1 sm:mt-1.5 flex flex-wrap items-center gap-1.5 sm:gap-2">
                    {product.price > 0 && <span className="text-xs sm:text-sm font-semibold text-gray-950">₹{product.price.toLocaleString('en-IN')}</span>}
                    {product.price > 0 && product.originalPrice > product.price && (
                      <span className="text-[10px] sm:text-[11px] text-gray-400 line-through font-light">
                        ₹{product.originalPrice.toLocaleString('en-IN')}
                      </span>
                    )}
                    {product.price > 0 && product.originalPrice > product.price && product.discountPercent > 0 && (
                      <span className="text-[10px] sm:text-[11px] text-green-700 font-medium">
                        ({product.discountPercent}% off)
                      </span>
                    )}
                  </div>}
                </div>
              </Link>
            );
          })}
        </div>

        {/* ================= 3. "VIEW ALL PRODUCTS" AT BOTTOM OF SECTION ================= */}
        <div className="mt-8 sm:mt-12 text-center">
          <Link
            to="/collection/women/kurtas-sets"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-full border border-gray-900 bg-white hover:bg-black text-gray-900 hover:text-white transition-all duration-300 text-xs font-semibold uppercase tracking-widest shadow-xs hover:shadow-md cursor-pointer group"
          >
            <span>View All Products</span>
            <span className="text-sm font-normal transition-transform group-hover:translate-x-1">&rarr;</span>
          </Link>
        </div>

      </div>
    </section>
  );
};
