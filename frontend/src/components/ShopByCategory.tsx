import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SHOP_CATEGORIES } from '../data';
import { productService } from '../services/productService';
import { CategoryMeta } from '../types/product';
import { optimizeCloudinaryUrl } from '../utils/cloudinaryImage';

export const ShopByCategory: React.FC = () => {
  const [categories, setCategories] = useState<Array<{ title: string; image: string; link: string; slug?: string }>>(
    SHOP_CATEGORIES
  );

  useEffect(() => {
    let isMounted = true;
    productService.getCategories()
      .then((data: CategoryMeta[]) => {
        if (isMounted && data && data.length > 0) {
          const mapped = data
            .filter((c) => c.isActive !== false)
            .map((c) => ({
              title: c.name || c.title,
              image: c.heroImage,
              link: `/collection/women/${c.slug}`,
              slug: c.slug
            }));
          if (mapped.length > 0) {
            setCategories(mapped);
          }
        }
      })
      .catch((err) => {
        console.warn('[ShopByCategory] Live categories fetch error, using fallback:', err);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (!categories.length) return null;

  return (
    <section className="py-8 lg:py-14 bg-white">
      {/* ================= DESKTOP VIEW (Bigger, Centered 8-Arch Layout) ================= */}
      <div className="hidden lg:block max-w-[1280px] xl:max-w-[1360px] mx-auto px-6 xl:px-8">
        {/* Section Heading */}
        <div className="text-center mb-8 xl:mb-10">
          <h2 className="font-serif text-3xl xl:text-4xl text-[#1a1a1a] font-normal tracking-wide">
            Shop By Category
          </h2>
          <div className="w-14 h-[2px] bg-[#c5a880] mx-auto mt-2.5" />
        </div>

        {/* 8-Card Centered Row with Larger Arched Proportions */}
        <div className="grid grid-cols-8 gap-3.5 xl:gap-5 justify-center items-start">
          {categories.map((cat, idx) => (
            <Link
              key={cat.slug || idx}
              to={cat.link}
              className="flex flex-col items-center group cursor-pointer"
            >
              {/* Arched dome container with larger height */}
              <div className="w-full aspect-[1/1.38] rounded-t-full rounded-b-xs overflow-hidden bg-neutral-100 shadow-xs group-hover:shadow-md transition-all duration-300">
                <img
                  src={optimizeCloudinaryUrl(cat.image, 400)}
                  alt={cat.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-500"
                />
              </div>

              {/* Category Label */}
              <span className="mt-3 text-[12px] xl:text-[13px] text-center font-semibold text-gray-800 group-hover:text-[#6B1D2F] transition-colors leading-tight tracking-tight whitespace-nowrap">
                {cat.title}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* ================= MOBILE VIEW (Mobile 4-col Grid) ================= */}
      <div className="block lg:hidden px-3">
        <div className="text-center mb-5">
          <h2 className="font-serif text-2xl text-gray-900 tracking-wide font-normal">
            Shop By Category
          </h2>
          <div className="w-10 h-[1.5px] bg-[#c5a880] mx-auto mt-2" />
        </div>

        {/* Mobile Grid */}
        <div className="grid grid-cols-4 gap-2.5">
          {categories.map((cat, idx) => (
            <Link
              key={cat.slug || idx}
              to={cat.link}
              className="flex flex-col items-center group cursor-pointer"
            >
              <div className="w-full aspect-[1/1.3] rounded-t-full rounded-b-xs overflow-hidden bg-gray-100 shadow-2xs">
                <img
                  src={optimizeCloudinaryUrl(cat.image, 400)}
                  alt={cat.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="mt-1.5 text-[11px] text-center font-medium text-gray-800 leading-tight line-clamp-1 group-hover:text-[#6B1D2F]">
                {cat.title}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
