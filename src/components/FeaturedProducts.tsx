import React, { useState } from 'react';
import { FEATURED_PRODUCTS, ProductItem } from '../data';
import { Heart, X, MessageCircle, ShoppingBag, Sparkles } from 'lucide-react';

export const FeaturedProducts: React.FC = () => {
  const [wishlist, setWishlist] = useState<Record<number, boolean>>({});
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);

  if (!FEATURED_PRODUCTS.length) return null;

  const toggleWishlist = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setWishlist((prev) => ({ ...prev, [idx]: !prev[idx] }));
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
          {FEATURED_PRODUCTS.slice(0, 8).map((product, idx) => {
            const isWishlisted = !!wishlist[idx];

            return (
              <div
                key={idx}
                onClick={() => setSelectedProduct(product)}
                className={`group flex-col cursor-pointer select-none ${
                  idx >= 4 ? 'hidden md:flex' : 'flex'
                }`}
              >
                {/* Product Image Container (Consistent 3:4 Aspect Ratio) */}
                <div className="relative aspect-[3/4] bg-neutral-100 overflow-hidden rounded-xl border border-gray-100 shadow-xs group-hover:shadow-xl transition-all duration-500">
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    className="w-full h-full object-cover object-top group-hover:scale-104 transition-transform duration-700 ease-out"
                  />

                  {/* Wishlist Heart Icon */}
                  <button
                    aria-label="Add to wishlist"
                    onClick={(e) => toggleWishlist(idx, e)}
                    className="absolute top-2 sm:top-2.5 right-2 sm:right-2.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/85 hover:bg-white flex items-center justify-center text-gray-700 hover:text-red-500 transition-all shadow-xs z-10 cursor-pointer active:scale-90"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-colors ${
                        isWishlisted ? 'fill-red-500 text-red-500' : 'text-gray-600'
                      }`}
                    />
                  </button>

                  {/* Quick View Button - Compact & Refined */}
                  <div className="absolute bottom-2 sm:bottom-2.5 inset-x-3 sm:inset-x-5 flex justify-center transition-all duration-300 ease-out lg:opacity-0 lg:group-hover:opacity-100 lg:translate-y-1.5 lg:group-hover:translate-y-0 z-10">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedProduct(product);
                      }}
                      className="w-full max-w-[124px] sm:max-w-[140px] py-1 sm:py-1.5 bg-white/95 hover:bg-black hover:text-white text-gray-900 text-[9px] sm:text-[10px] font-semibold uppercase tracking-widest shadow-xs hover:shadow-md transition-all rounded-xs border border-gray-200/80 cursor-pointer text-center"
                    >
                      Quick View
                    </button>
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

                  <div className="mt-1 sm:mt-1.5 flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="text-xs sm:text-sm font-semibold text-gray-950">
                      {product.price}
                    </span>
                    {product.originalPrice && (
                      <span className="text-[10px] sm:text-[11px] text-gray-400 line-through font-light">
                        {product.originalPrice}
                      </span>
                    )}
                    {product.discount && (
                      <span className="text-[10px] sm:text-[11px] text-green-700 font-medium">
                        ({product.discount})
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ================= 3. "VIEW ALL PRODUCTS" CHANGED TO BOTTOM OF SECTION ================= */}
        <div className="mt-8 sm:mt-12 text-center">
          <a
            href="/collection"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-full border border-gray-900 bg-white hover:bg-black text-gray-900 hover:text-white transition-all duration-300 text-xs font-semibold uppercase tracking-widest shadow-xs hover:shadow-md cursor-pointer group"
          >
            <span>View All Products</span>
            <span className="text-sm font-normal transition-transform group-hover:translate-x-1">&rarr;</span>
          </a>
        </div>

      </div>

      {/* ================= 4. QUICK VIEW MODAL ================= */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl relative flex flex-col sm:flex-row border border-gray-100"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-gray-700 hover:text-black flex items-center justify-center shadow-md cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Left: Product Image */}
            <div className="w-full sm:w-1/2 aspect-[3/4] bg-neutral-100 shrink-0">
              <img
                src={selectedProduct.image}
                alt={selectedProduct.name}
                className="w-full h-full object-cover object-top"
              />
            </div>

            {/* Right: Product Details & Actions */}
            <div className="p-5 sm:p-6 flex flex-col justify-between flex-1">
              <div>
                <div className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest text-[#b38e5d] font-semibold mb-1">
                  <Sparkles className="w-3 h-3 text-[#b38e5d]" />
                  <span>Featured Atelier</span>
                </div>

                <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-900">
                  {selectedProduct.designer}
                </h4>

                <h3 className="font-serif text-lg text-gray-800 font-normal mt-1 leading-snug">
                  {selectedProduct.name}
                </h3>

                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-lg font-bold text-gray-950">
                    {selectedProduct.price}
                  </span>
                  {selectedProduct.originalPrice && (
                    <span className="text-xs text-gray-400 line-through">
                      {selectedProduct.originalPrice}
                    </span>
                  )}
                  {selectedProduct.discount && (
                    <span className="text-xs text-green-700 font-medium">
                      ({selectedProduct.discount})
                    </span>
                  )}
                </div>

                <div className="mt-3 text-[11px] text-gray-500 font-light space-y-1">
                  <p>&bull; 100% Authentic Handloom Unstitched Silks</p>
                  <p>&bull; Master Karigar Hand-Embroidered Zardozi</p>
                  <p>&bull; Ready for Custom Tailoring & Sizing</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 space-y-2">
                <button
                  onClick={() => {
                    const text = encodeURIComponent(
                      `Hello! I'm interested in "${selectedProduct.name}" by ${selectedProduct.designer} (${selectedProduct.price}) from the Featured Designs collection.`
                    );
                    window.open(`https://wa.me/918754170514?text=${text}`, '_blank');
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#c5a880] to-[#e6d5b8] hover:from-[#d8c3a5] hover:to-[#f0e4cf] text-black text-xs font-semibold uppercase tracking-wider shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Inquire on WhatsApp</span>
                </button>

                <button
                  onClick={() => setSelectedProduct(null)}
                  className="w-full py-2.5 px-4 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-800 text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Continue Browsing</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
