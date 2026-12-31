import React from 'react';
import { Link } from 'react-router-dom';
import { useHomepageCatalog } from '../services/homepageCatalog';
import { fallbackBrokenImage, imageSizes, imageSrcSet, resolveImage } from '../utils/resolveImage';
import { useTouchLayout } from '../hooks/useTouchAutoSlide';
import './ShopByCategory.css';

export const ShopByCategory: React.FC = () => {
  const { categories, loading } = useHomepageCatalog();
  const touchLayout = useTouchLayout();

  return (
    <section className="shop-category-section py-8 lg:py-14 bg-white" aria-labelledby="shop-category-heading">
      <div className="shop-category-container">
        <div className="text-center mb-6 lg:mb-8 xl:mb-10">
          <h2 id="shop-category-heading" className="font-serif text-2xl lg:text-3xl xl:text-4xl text-[#1a1a1a] font-normal tracking-wide">
            Shop By Category
          </h2>
          <div className="w-14 h-[2px] bg-[#c5a880] mx-auto mt-2.5" />
        </div>

        {loading ? (
          <div className="shop-category-cards" aria-label="Loading categories">
            {Array.from({ length: 4 }, (_, index) => <div key={index} className="shop-category-skeleton" />)}
          </div>
        ) : categories.length ? (
          <div className="shop-category-cards" style={{ '--shop-category-count': categories.length } as React.CSSProperties}>
            {categories.map((category, index) => {
              const title = category.name || category.title || category.slug;
              return (
                <Link key={category.slug} to={`/collection/women/${category.slug}`} className="shop-category-card group">
                  <div className="shop-category-image rounded-t-full rounded-b-xs overflow-hidden bg-neutral-100 shadow-xs group-hover:shadow-md transition-all duration-300">
                    <img src={resolveImage(category.heroImage, 480)} srcSet={imageSrcSet(category.heroImage)} sizes={imageSizes('30vw', '180px')} width={480} height={600} alt={title} onError={fallbackBrokenImage} loading={index < (touchLayout ? 3 : 2) ? 'eager' : 'lazy'} fetchPriority={index < (touchLayout ? 3 : 2) ? 'high' : 'low'} decoding="async" className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-500" />
                  </div>
                  <span className="mt-3 text-[12px] xl:text-[13px] text-center font-semibold text-gray-800 group-hover:text-[#6B1D2F] transition-colors leading-tight tracking-tight">
                    {title}
                  </span>
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-gray-500">No active categories are available right now.</p>
        )}
      </div>
    </section>
  );
};
