import React from 'react';
import { WEDDING_EDIT, CELEBRITY_CLOSET, CURATED_AZA } from '../data';

export const CuratedSection: React.FC = () => {
  return (
    <section className="py-8 lg:py-14 bg-white">
      <div className="wrapperContainer space-y-12 lg:space-y-16">
        {/* Curated by Aza */}
        {CURATED_AZA.length > 0 && (
          <div>
            <div className="text-center mb-6 lg:mb-8">
              <h2 className="font-serif text-2xl lg:text-3xl text-gray-900 tracking-wide">
                Curated By Aza
              </h2>
              <p className="text-xs lg:text-sm text-gray-500 font-light mt-1">
                Handpicked luxury selections for the discerning wardrobe
              </p>
              <div className="w-12 h-0.5 bg-[#b38e5d] mx-auto mt-2" />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-4">
              {CURATED_AZA.map((item, idx) => (
                <a
                  key={idx}
                  href={item.link}
                  className="group block aspect-[3/4] overflow-hidden rounded-xs bg-gray-100 border border-gray-200 relative"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-2.5 text-center justify-center">
                    <span className="text-white text-xs font-medium tracking-wide">
                      {item.title}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* The Wedding Edit */}
        {WEDDING_EDIT.length > 0 && (
          <div>
            <div className="text-center mb-6 lg:mb-8">
              <h2 className="font-serif text-2xl lg:text-3xl text-gray-900 tracking-wide">
                The Wedding Edit
              </h2>
              <p className="text-xs lg:text-sm text-gray-500 font-light mt-1">
                Bridal, groom and destination wedding splendour
              </p>
              <div className="w-12 h-0.5 bg-[#b38e5d] mx-auto mt-2" />
            </div>
            <div className="flex gap-4 overflow-x-auto scrollbar-none pb-4">
              {WEDDING_EDIT.map((item, idx) => (
                <a
                  key={idx}
                  href={item.link}
                  className="flex-shrink-0 w-[200px] sm:w-[240px] lg:w-[280px] group"
                >
                  <div className="aspect-[3/4] overflow-hidden rounded-xs bg-gray-100 border border-gray-200">
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <h3 className="mt-2 text-xs lg:text-sm font-medium text-gray-900 text-center group-hover:text-[#b38e5d] transition-colors">
                    {item.title}
                  </h3>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Celebrity Closet */}
        {CELEBRITY_CLOSET.length > 0 && (
          <div>
            <div className="text-center mb-6 lg:mb-8">
              <h2 className="font-serif text-2xl lg:text-3xl text-gray-900 tracking-wide">
                Celebrity Closet
              </h2>
              <p className="text-xs lg:text-sm text-gray-500 font-light mt-1">
                Styles spotted on Bollywood stars and trendsetters
              </p>
              <div className="w-12 h-0.5 bg-[#b38e5d] mx-auto mt-2" />
            </div>
            <div className="flex gap-4 overflow-x-auto scrollbar-none pb-4">
              {CELEBRITY_CLOSET.map((item, idx) => (
                <a
                  key={idx}
                  href={item.link}
                  className="flex-shrink-0 w-[180px] sm:w-[220px] lg:w-[250px] group"
                >
                  <div className="aspect-[3/4] overflow-hidden rounded-xs bg-gray-100 border border-gray-200 relative">
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <h3 className="mt-2 text-xs font-semibold uppercase tracking-wider text-gray-900 text-center group-hover:text-[#b38e5d] transition-colors line-clamp-1">
                    {item.title}
                  </h3>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

