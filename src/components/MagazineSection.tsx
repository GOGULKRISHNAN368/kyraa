import React from 'react';
import { EDITORIALS } from '../data';

export const MagazineSection: React.FC = () => {
  if (!EDITORIALS.length) return null;

  return (
    <section className="py-8 lg:py-14 bg-white border-t border-gray-100">
      <div className="wrapperContainer">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 lg:mb-10">
          <div>
            <h2 className="font-serif text-2xl lg:text-3xl text-gray-900 tracking-wide">
              Aza Editorials
            </h2>
            <p className="text-xs lg:text-sm text-gray-500 font-light mt-1">
              Trends, runway reports, and style guides from our editors
            </p>
          </div>
          <a
            href="https://www.azafashions.com/blog"
            target="_blank"
            rel="noreferrer"
            className="mt-2 md:mt-0 text-xs font-semibold uppercase tracking-wider text-black hover:text-[#b38e5d] transition-colors border-b border-black pb-0.5 inline-block self-start md:self-auto"
          >
            Read All Stories &rarr;
          </a>
        </div>

        {/* Editorials Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          {EDITORIALS.map((article, idx) => (
            <a
              key={idx}
              href={article.link}
              target="_blank"
              rel="noreferrer"
              className="group flex flex-col cursor-pointer"
            >
              <div className="aspect-[16/10] overflow-hidden rounded-xs bg-gray-100 border border-gray-200 shadow-xs group-hover:shadow-md transition-shadow">
                <img
                  src={article.image}
                  alt={article.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <span className="text-[10px] text-[#9c773a] font-semibold uppercase tracking-widest mt-3">
                {article.date}
              </span>
              <h3 className="font-serif text-sm lg:text-base text-gray-900 font-medium mt-1 line-clamp-2 group-hover:text-[#b38e5d] transition-colors leading-snug">
                {article.title}
              </h3>
              <span className="text-xs text-gray-500 mt-2 font-light underline decoration-gray-300 group-hover:text-black">
                Read Story
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

