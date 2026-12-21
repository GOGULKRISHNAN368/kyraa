import React from 'react';
import { Link } from 'react-router-dom';
import { useHomepageCatalog } from '../services/homepageCatalog';
import { optimizeCloudinaryUrl } from '../utils/cloudinaryImage';

export const BulletMenu: React.FC = () => {
  const { categories, products } = useHomepageCatalog();
  const items = categories.map((category) => ({
    id: category.slug,
    title: category.name || category.title || category.slug,
    url: `/collection/women/${category.slug}`,
    image: products.find((product) => product.category === category.slug)?.images[0] || '',
    alt: products.find((product) => product.category === category.slug)?.name || category.name || category.slug
  })).filter((item) => item.image);
  if (!items.length) return null;
  return (
    <section className="bg-white py-3 border-b border-gray-100 lg:hidden">
      <div className="wrapperContainer">
        <div className="flex items-center gap-3 overflow-x-auto scrollbar-none px-1 py-1 justify-start">
          {items.map((item, idx) => (
            <Link
              key={item.id}
              to={item.url}
              className="flex flex-col items-center flex-shrink-0 group cursor-pointer"
            >
              <div className="w-[60px] h-[60px] sm:w-[68px] sm:h-[68px] rounded-full p-[2px] border border-gray-200 group-hover:border-[#6B1D2F] transition-colors overflow-hidden">
                <img
                  src={optimizeCloudinaryUrl(item.image, 600)}
                  alt={item.alt}
                  width={68}
                  height={68}
                  loading={idx < 6 ? 'eager' : 'lazy'}
                  fetchPriority={idx < 6 ? 'low' : undefined}
                  decoding="async"
                  className="w-full h-full object-cover rounded-full group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <span className="mt-1 text-[11px] text-center text-[#222222] font-normal tracking-tight group-hover:text-black transition-colors whitespace-nowrap">
                {item.title}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
