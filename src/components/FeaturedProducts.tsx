import React from 'react';
import { FEATURED_PRODUCTS } from '../data';
import { Heart } from 'lucide-react';

export const FeaturedProducts: React.FC = () => {
  if (!FEATURED_PRODUCTS.length) return null;

  return (
    <section className="py-8 lg:py-14 bg-white">
      <div className="wrapperContainer">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 lg:mb-10">
          <div>
            <h2 className="font-serif text-2xl lg:text-3xl text-gray-900 tracking-wide">
              Featured Designers
            </h2>
            <p className="text-xs lg:text-sm text-gray-500 font-light mt-1">
              Your celebration, beautifully curated
            </p>
          </div>
          <a
            href="/collection"
            className="mt-2 md:mt-0 text-xs font-semibold uppercase tracking-wider text-black hover:text-[#b38e5d] transition-colors border-b border-black pb-0.5 inline-block self-start md:self-auto"
          >
            View All Products &rarr;
          </a>
        </div>

        {/* Product Grid: 2 columns on mobile, 3 on tablet, 4 on desktop */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          {FEATURED_PRODUCTS.slice(0, 8).map((product, idx) => (
            <div key={idx} className="group flex flex-col cursor-pointer">
              {/* Product Image Container */}
              <div className="relative aspect-[3/4] bg-gray-100 overflow-hidden rounded-xs border border-gray-100">
                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                
                {/* Wishlist Heart Icon */}
                <button
                  aria-label="Add to wishlist"
                  className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/80 hover:bg-white flex items-center justify-center text-gray-600 hover:text-red-500 transition-colors shadow-xs"
                >
                  <Heart className="w-4 h-4" />
                </button>

                {/* Quick Add Bar on Desktop Hover */}
                <div className="absolute bottom-0 inset-x-0 p-2 bg-gradient-to-t from-black/50 to-transparent translate-y-full group-hover:translate-y-0 transition-transform duration-300 hidden lg:block">
                  <button className="w-full py-2 bg-white text-black text-xs font-semibold uppercase tracking-wider hover:bg-black hover:text-white transition-colors">
                    Quick View
                  </button>
                </div>
              </div>

              {/* Product Info */}
              <div className="mt-2.5 flex flex-col flex-1">
                <span className="text-[11px] lg:text-xs font-semibold uppercase tracking-wider text-gray-900 line-clamp-1">
                  {product.designer}
                </span>
                <h3 className="text-xs text-gray-600 font-light mt-0.5 line-clamp-1">
                  {product.name}
                </h3>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-xs lg:text-sm font-medium text-gray-950">
                    {product.price}
                  </span>
                  {product.originalPrice && (
                    <span className="text-[11px] text-gray-400 line-through">
                      {product.originalPrice}
                    </span>
                  )}
                  {product.discount && (
                    <span className="text-[10px] text-green-700 font-medium">
                      ({product.discount})
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

