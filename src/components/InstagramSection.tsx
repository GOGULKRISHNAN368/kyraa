import React from 'react';
import { INSTAGRAM_POSTS } from '../data';
import { InstagramIcon } from './SocialIcons';

export const InstagramSection: React.FC = () => {
  if (!INSTAGRAM_POSTS.length) return null;

  return (
    <section className="py-8 lg:py-14 bg-[#faf9f6]">
      <div className="wrapperContainer">
        <div className="text-center mb-6 lg:mb-10">
          <div className="flex items-center justify-center gap-2 mb-1">
            <InstagramIcon className="w-5 h-5 text-gray-800" />
            <h2 className="font-serif text-2xl lg:text-3xl text-gray-900 tracking-wide">
              Shop Aza's Instagram
            </h2>
          </div>
          <a
            href="https://www.instagram.com/azafashions"
            target="_blank"
            rel="noreferrer"
            className="text-xs text-gray-500 font-light hover:text-black transition-colors"
          >
            @azafashions
          </a>
          <div className="w-12 h-0.5 bg-[#b38e5d] mx-auto mt-2" />
        </div>

        {/* 5-col / 2-col Instagram Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 lg:gap-4">
          {INSTAGRAM_POSTS.slice(0, 5).map((post, idx) => (
            <a
              key={idx}
              href={post.link}
              target="_blank"
              rel="noreferrer"
              className="group relative aspect-square overflow-hidden rounded-xs bg-gray-200 block shadow-xs"
            >
              <img
                src={post.image}
                alt="Instagram post"
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white p-2">
                <InstagramIcon className="w-6 h-6 mb-1" />
                <span className="text-[11px] font-semibold tracking-wider uppercase">
                  Shop The Look
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
