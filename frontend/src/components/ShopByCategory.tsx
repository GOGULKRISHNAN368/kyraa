import React from 'react';
import { Link } from 'react-router-dom';
import { useHomepageCatalog } from '../services/homepageCatalog';
import { optimizeCloudinaryUrl } from '../utils/cloudinaryImage';
import './ShopByCategory.css';

export const ShopByCategory: React.FC = () => {
  const { categories, products } = useHomepageCatalog();
  const cards = categories.map((category) => ({
    title: category.name || category.title || category.slug,
    product: products.find((item) => item.category === category.slug && item.images[0]),
    image: products.find((item) => item.category === category.slug && item.images[0])?.images[0] || '',
    link: `/collection/women/${category.slug}`,
    slug: category.slug
  })).filter((category) => category.image);

  if (!cards.length) return null;

  return (
    <section className="py-8 lg:py-14 bg-white">
      {/* ================= DESKTOP VIEW (Bigger, Centered 8-Arch Layout) ================= */}
      <div className="shop-category-desktop hidden lg:block max-w-[1280px] xl:max-w-[1360px] mx-auto px-6 xl:px-8">
        {/* Section Heading */}
        <div className="text-center mb-8 xl:mb-10">
          <h2 className="font-serif text-3xl xl:text-4xl text-[#1a1a1a] font-normal tracking-wide">
            Shop By Category
          </h2>
          <div className="w-14 h-[2px] bg-[#c5a880] mx-auto mt-2.5" />
        </div>

        {/* 8-Card Centered Row with Larger Arched Proportions */}
        <div className="shop-category-cards">
          {cards.map((cat, idx) => (
            <Link
              key={cat.slug || idx}
              to={cat.link}
              className="shop-category-card flex flex-col items-center group cursor-pointer"
            >
              {/* Arched dome container with larger height */}
              <div className="w-full aspect-[1/1.38] rounded-t-full rounded-b-xs overflow-hidden bg-neutral-100 shadow-xs group-hover:shadow-md transition-all duration-300">
                <img
                  src={optimizeCloudinaryUrl(cat.image, 600)}
                  alt={cat.product?.name || cat.title}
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
      <div className="shop-category-mobile block lg:hidden px-3">
        <div className="text-center mb-5">
          <h2 className="font-serif text-2xl text-gray-900 tracking-wide font-normal">
            Shop By Category
          </h2>
          <div className="w-10 h-[1.5px] bg-[#c5a880] mx-auto mt-2" />
        </div>

        {/* Mobile Grid */}
        <div className="grid grid-cols-4 gap-2.5">
          {cards.map((cat, idx) => (
            <Link
              key={cat.slug || idx}
              to={cat.link}
              className="flex flex-col items-center group cursor-pointer"
            >
              <div className="w-full aspect-[1/1.3] rounded-t-full rounded-b-xs overflow-hidden bg-gray-100 shadow-2xs">
                <img
                  src={optimizeCloudinaryUrl(cat.image, 600)}
                  alt={cat.product?.name || cat.title}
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
