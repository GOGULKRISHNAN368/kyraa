import React from 'react';
import { TRUST_STATS } from '../data';

export const TrustRibbon: React.FC = () => {
  return (
    <section className="bg-white border-y border-gray-200 py-6 my-6 lg:my-10">
      <div className="wrapperContainer">
        <div className="grid grid-cols-2 lg:grid-cols-4 lg:[&>div]:border-r lg:[&>div]:border-r-gray-200 [&>div:last-child]:border-r-0">
          {TRUST_STATS.map((stat, idx) => (
            <div
              key={idx}
              className="flex flex-col items-center justify-center gap-y-1 lg:gap-y-1.5 py-3 px-2 text-center"
            >
              <div className="flex items-center justify-center w-10 h-10 lg:w-20 lg:h-12">
                <span
                  className="bgImages block w-7 h-7 lg:w-11 lg:h-11"
                  style={{ backgroundPosition: stat.spritePosition }}
                />
              </div>
              <p className="text-xs font-light leading-4 text-center lg:leading-6 lg:text-base text-gray-800">
                <strong className="font-semibold text-black block lg:inline text-sm lg:text-lg">
                  {stat.count}
                </strong>{' '}
                <span className="text-gray-600">{stat.label}</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

