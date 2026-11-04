import React from 'react';
import { SHOP_OCCASIONS } from '../data';

export const ShopByOccasion: React.FC = () => {
  if (!SHOP_OCCASIONS.length) return null;

  return (
    <section className="py-8 lg:py-14 bg-[#fbfbfb]">
      <div className="wrapperContainer">
        <div className="text-center mb-6 lg:mb-10">
          <h2 className="font-serif text-2xl lg:text-3xl text-gray-900 tracking-wide">
            Shop By Occasion
          </h2>
          <p className="text-xs lg:text-sm text-gray-500 font-light mt-1">
            Curated ensembles for life's most memorable moments
          </p>
          <div className="w-12 h-0.5 bg-[#b38e5d] mx-auto mt-2" />
        </div>

        {/* Occasion Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-4">
          {SHOP_OCCASIONS.map((occ, idx) => (
            <a
              key={idx}
              href={occ.link}
              className="group relative aspect-[3/4] overflow-hidden rounded-xs bg-gray-100 border border-gray-200 block shadow-xs hover:shadow-md transition-all"
            >
              <img
                src={occ.image}
                alt={occ.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex flex-col justify-end p-3 text-center">
                <h3 className="font-serif text-sm lg:text-base text-white tracking-wide font-medium">
                  {occ.title}
                </h3>
                <span className="text-[10px] text-gray-300 uppercase tracking-widest mt-0.5 group-hover:text-[#e4cfb3] transition-colors">
                  Shop Now &rarr;
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

