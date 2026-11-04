import React from 'react';
import { STORES } from '../data';
import { MapPin } from 'lucide-react';

export const StoresSection: React.FC = () => {
  if (!STORES.length) return null;

  return (
    <section className="py-8 lg:py-14 bg-[#faf9f6]">
      <div className="wrapperContainer">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 lg:mb-10">
          <div>
            <h2 className="font-serif text-2xl lg:text-3xl text-gray-900 tracking-wide">
              Our Stores
            </h2>
            <p className="text-xs lg:text-sm text-gray-500 font-light mt-1">
              Experience luxury in person at our flagship boutiques
            </p>
          </div>
          <a
            href="/store-locator"
            className="mt-2 md:mt-0 text-xs font-semibold uppercase tracking-wider text-black hover:text-[#b38e5d] transition-colors border-b border-black pb-0.5 inline-block self-start md:self-auto"
          >
            Locate All Stores &rarr;
          </a>
        </div>

        {/* Stores row */}
        <div className="flex gap-4 lg:gap-6 overflow-x-auto scrollbar-none pb-4">
          {STORES.map((store, idx) => (
            <a
              key={idx}
              href={store.link}
              className="flex-shrink-0 w-[240px] sm:w-[280px] lg:w-[320px] group block"
            >
              <div className="aspect-[16/10] overflow-hidden rounded-xs bg-gray-200 border border-gray-200 shadow-xs group-hover:shadow-md transition-shadow">
                <img
                  src={store.image}
                  alt={store.city}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#b38e5d]" />
                  <h3 className="text-xs lg:text-sm font-semibold uppercase tracking-wider text-gray-900 group-hover:text-[#9c773a] transition-colors">
                    {store.city}
                  </h3>
                </div>
                <span className="text-[11px] text-gray-500 uppercase tracking-tight">
                  Visit &rarr;
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

