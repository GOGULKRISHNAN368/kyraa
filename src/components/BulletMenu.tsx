import React from 'react';
import { BULLET_MENU } from '../data';

export const BulletMenu: React.FC = () => {
  return (
    <section className="bg-white py-3 border-b border-gray-100 lg:hidden">
      <div className="wrapperContainer">
        <div className="flex items-center gap-3 overflow-x-auto scrollbar-none px-1 py-1 justify-start">
          {BULLET_MENU.map((item) => (
            <a
              key={item.id}
              href={item.url}
              className="flex flex-col items-center flex-shrink-0 group cursor-pointer"
            >
              <div className="w-[60px] h-[60px] sm:w-[68px] sm:h-[68px] rounded-full p-[2px] border border-gray-200 group-hover:border-[#b38e5d] transition-colors overflow-hidden">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover rounded-full group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <span className="mt-1 text-[11px] text-center text-[#222222] font-normal tracking-tight group-hover:text-black transition-colors whitespace-nowrap">
                {item.title}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
