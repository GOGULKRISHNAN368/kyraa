import React from 'react';
import { Link } from 'react-router-dom';
import { useHomepageCatalog } from '../services/homepageCatalog';

export const TopStrip: React.FC = () => {
  const { categories } = useHomepageCatalog();

  return (
    <div className="bg-[#FFF6F0] border-b border-[#f0e4dc] hidden lg:block">
      <div className="wrapperContainer flex items-center justify-between h-[30px] text-[11px] xl:text-xs">
        {/* Category segment links */}
        <ul className="flex items-center gap-x-4 uppercase tracking-wide">
          {categories.map((cat) => (
            <li
              key={cat.slug}
              className="h-[30px] flex items-center px-1 relative transition-colors text-[#666666] hover:text-black font-normal"
            >
              <Link to={`/collection/women/${cat.slug}`}>{cat.name || cat.title || cat.slug}</Link>
            </li>
          ))}
        </ul>

        {/* Styling assistance notification */}
        <div className="flex items-center text-[#444444] text-[11px] xl:text-xs">
          <span>
            For styling assistance &amp; customizations, WhatsApp us at{' '}
            <a
              href="https://api.whatsapp.com/send?phone=918754170514"
              target="_blank"
              rel="noreferrer"
              className="text-black font-medium underline hover:text-[#c5a880] transition-colors"
            >
              +91-8754170514
            </a>
          </span>
        </div>
      </div>
    </div>
  );
};
