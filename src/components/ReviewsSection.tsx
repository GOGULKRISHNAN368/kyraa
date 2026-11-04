import React from 'react';
import { REVIEWS } from '../data';
import { Star } from 'lucide-react';

export const ReviewsSection: React.FC = () => {
  if (!REVIEWS.length) return null;

  return (
    <section className="py-8 lg:py-14 bg-white border-t border-gray-100">
      <div className="wrapperContainer">
        <div className="text-center mb-6 lg:mb-10">
          <h2 className="font-serif text-2xl lg:text-3xl text-gray-900 tracking-wide">
            Reviews And Ratings
          </h2>
          <p className="text-xs lg:text-sm text-gray-500 font-light mt-1">
            Loved by clients in over 75 countries across the globe
          </p>
          <div className="w-12 h-0.5 bg-[#b38e5d] mx-auto mt-2" />
        </div>

        {/* Reviews Cards Slider */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          {REVIEWS.slice(0, 4).map((rev, idx) => (
            <div
              key={idx}
              className="bg-[#fafafa] p-5 rounded-xs border border-gray-200 flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow"
            >
              <div>
                {/* 5 Stars */}
                <div className="flex items-center gap-1 text-[#c5a880] mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs lg:text-sm text-gray-700 font-light italic leading-relaxed line-clamp-4">
                  "{rev.text}"
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-gray-200 flex items-center justify-between text-xs">
                <div>
                  <h4 className="font-semibold text-gray-900">{rev.author}</h4>
                  <span className="text-[11px] text-gray-500 font-light">{rev.location}</span>
                </div>
                <span className="text-[10px] text-green-700 bg-green-50 px-2 py-0.5 rounded-full font-medium">
                  Verified
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

