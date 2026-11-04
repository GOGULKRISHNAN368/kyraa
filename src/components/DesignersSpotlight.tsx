import React from 'react';
import { SPOTLIGHT_DESIGNERS } from '../data';

export const DesignersSpotlight: React.FC = () => {
  if (!SPOTLIGHT_DESIGNERS.length) return null;

  return (
    <section className="py-8 lg:py-14 bg-[#faf9f6]">
      <div className="wrapperContainer">
        <div className="text-center mb-6 lg:mb-10">
          <h2 className="font-serif text-2xl lg:text-3xl text-gray-900 tracking-wide">
            Designers In The Spotlight
          </h2>
          <p className="text-xs lg:text-sm text-gray-500 font-light mt-1">
            Iconic Indian couturiers and modern trendsetters
          </p>
          <div className="w-12 h-0.5 bg-[#b38e5d] mx-auto mt-2" />
        </div>

        {/* Horizontal Slider / Grid */}
        <div className="flex gap-4 lg:gap-6 overflow-x-auto scrollbar-none pb-4">
          {SPOTLIGHT_DESIGNERS.map((designer, idx) => (
            <a
              key={idx}
              href={designer.link}
              className="flex-shrink-0 w-[180px] sm:w-[220px] lg:w-[260px] group cursor-pointer"
            >
              <div className="aspect-[3/4] overflow-hidden rounded-sm bg-gray-200 border border-gray-200 group-hover:border-[#b38e5d] transition-colors relative">
                <img
                  src={designer.image}
                  alt={designer.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                  <span className="text-white text-xs font-medium uppercase tracking-wider">
                    View Collection &rarr;
                  </span>
                </div>
              </div>
              <h3 className="mt-2.5 text-xs lg:text-sm font-semibold uppercase tracking-wider text-center text-gray-900 group-hover:text-[#9c773a] transition-colors">
                {designer.name}
              </h3>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

