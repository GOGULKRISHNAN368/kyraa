import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useHomepageCatalog } from '../services/homepageCatalog';
import { fallbackBrokenImage, resolveImage } from '../utils/resolveImage';
import { useTouchAutoSlide } from '../hooks/useTouchAutoSlide';
import './ShopByCategory.css';

export const ShopByCategory: React.FC = () => {
  const { categories, loading } = useHomepageCatalog();
  const cardsRef = useRef<HTMLDivElement>(null);
  const [displayCategories, setDisplayCategories] = useState(categories);
  useEffect(() => setDisplayCategories(categories), [categories]);
  const advanceCategory = useCallback(() => {
    setDisplayCategories((current) => current.length > 1 ? [...current.slice(1), current[0]] : current);
  }, []);
  const touchLayout = useTouchAutoSlide(cardsRef, displayCategories.length, advanceCategory, !loading);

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
          <div ref={cardsRef} className="shop-category-cards">
            {displayCategories.map((category, index) => {
              const title = category.name || category.title || category.slug;
              return (
                <Link key={category.slug} to={`/collection/women/${category.slug}`} className="shop-category-card group">
                  <div className="shop-category-image rounded-t-full rounded-b-xs overflow-hidden bg-neutral-100 shadow-xs group-hover:shadow-md transition-all duration-300">
                    <img src={resolveImage(category.heroImage)} alt={title} onError={fallbackBrokenImage} loading={touchLayout ? 'eager' : 'lazy'} fetchPriority={index < 2 ? 'high' : 'low'} decoding="async" className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-500" />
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
