import React from 'react';
import { NAV_CATEGORIES } from '../data';

export const TopStrip: React.FC = () => {
  const displayTitles: Record<string, string> = {
    MEN: 'FESTIVE GLOW',
    KIDS: 'EVERYDAY ELEGANCE',
    JEWELLERY: 'FUSION STORIES',
    ACCESSORIES: 'SALE STEALS',
    "WHAT'S NEXT?": "WHAT'S NEW"
  };

  return (
    <div className="bg-[#FFF6F0] border-b border-[#f0e4dc] hidden lg:block">
      <div className="wrapperContainer flex items-center justify-between h-[30px] text-[11px] xl:text-xs">
        {/* Category segment links */}
        <ul className="flex items-center gap-x-4 uppercase tracking-wide">
          {NAV_CATEGORIES.map((cat, idx) => (
            <li
              key={idx}
              className={`h-[30px] flex items-center px-1 relative transition-colors ${
                cat.active
                  ? 'text-black font-semibold border-b-2 border-black'
                  : 'text-[#666666] hover:text-black font-normal'
              }`}
            >
              <a href={cat.url} target={cat.external ? '_blank' : '_self'} rel="noreferrer">
                {displayTitles[cat.title] ?? cat.title}
              </a>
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
