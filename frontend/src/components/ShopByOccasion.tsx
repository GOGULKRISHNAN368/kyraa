import React from 'react';
import { optimizeCloudinaryUrl } from '../utils/cloudinaryImage';

interface OccasionCard {
  title: string;
  image: string;
  link: string;
}

const OCCASIONS: Record<string, OccasionCard> = {
  suits: {
    title: 'Celebration Suits',
    image: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869958/kyraastyle/occasions/celebration_suits.jpg',
    link: '/collection/women/kurta-sets'
  },
  bridesmaid: {
    title: 'The Bridesmaid Collective',
    image: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869957/kyraastyle/occasions/bridesmaid_collective.jpg',
    link: '/wedding'
  },
  shades: {
    title: 'The Shades of Celebration',
    image: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869962/kyraastyle/occasions/shades_of_celebration.jpg',
    link: '/the-festive-shop'
  },
  wedding: {
    title: 'Wedding',
    image: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869963/kyraastyle/occasions/wedding.jpg',
    link: '/wedding'
  },
  reception: {
    title: 'Reception',
    image: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869959/kyraastyle/occasions/reception.jpg',
    link: '/collection/women/lehengas'
  },
  sangeet: {
    title: 'Sangeet',
    image: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869960/kyraastyle/occasions/sangeet.jpg',
    link: '/collection/women/lehengas'
  }
};

export const ShopByOccasion: React.FC = () => {
  return (
    <section className="py-7 sm:py-10 lg:py-14 bg-white relative overflow-hidden" id="shop-by-occasion">
      <div className="wrapperContainer">
        
        {/* ================= SECTION HEADER ================= */}
        <div className="mb-4 sm:mb-6">
          <h2 className="font-serif text-2xl sm:text-3xl text-gray-900 tracking-wide">
            Shop By Occasion
          </h2>
        </div>

        {/* ================= DESKTOP LAYOUT (lg:block) ================= */}
        <div className="hidden lg:grid grid-cols-12 gap-3 h-[420px] xl:h-[450px]">
          {/* Column 1: Celebration Suits (Tall - Full Height of Both Rows) */}
          <div className="col-span-4 h-full">
            <a
              href={OCCASIONS.suits.link}
              className="group relative w-full h-full block rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300"
            >
              <img
                src={optimizeCloudinaryUrl(OCCASIONS.suits.image, 800)}
                alt={OCCASIONS.suits.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-700 ease-out"
              />
            </a>
          </div>

          {/* Column 2: The Bridesmaid Collective (Top) & Wedding (Bottom) */}
          <div className="col-span-4 flex flex-col gap-3 h-full">
            <a
              href={OCCASIONS.bridesmaid.link}
              className="group relative w-full flex-1 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300"
            >
              <img
                src={optimizeCloudinaryUrl(OCCASIONS.bridesmaid.image, 800)}
                alt={OCCASIONS.bridesmaid.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-700 ease-out"
              />
            </a>

            <a
              href={OCCASIONS.wedding.link}
              className="group relative w-full flex-1 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300"
            >
              <img
                src={optimizeCloudinaryUrl(OCCASIONS.wedding.image, 800)}
                alt={OCCASIONS.wedding.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-700 ease-out"
              />
            </a>
          </div>

          {/* Column 3: The Shades of Celebration (Top) & [Reception + Sangeet] (Bottom) */}
          <div className="col-span-4 flex flex-col gap-3 h-full">
            <a
              href={OCCASIONS.shades.link}
              className="group relative w-full flex-1 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300"
            >
              <img
                src={optimizeCloudinaryUrl(OCCASIONS.shades.image, 800)}
                alt={OCCASIONS.shades.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-700 ease-out"
              />
            </a>

            <div className="flex gap-3 flex-1">
              <a
                href={OCCASIONS.reception.link}
                className="group relative flex-1 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300"
              >
                <img
                  src={optimizeCloudinaryUrl(OCCASIONS.reception.image, 480)}
                  alt={OCCASIONS.reception.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-700 ease-out"
                />
              </a>

              <a
                href={OCCASIONS.sangeet.link}
                className="group relative flex-1 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300"
              >
                <img
                  src={optimizeCloudinaryUrl(OCCASIONS.sangeet.image, 480)}
                  alt={OCCASIONS.sangeet.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-700 ease-out"
                />
              </a>
            </div>
          </div>
        </div>

        {/* ================= MOBILE LAYOUT (lg:hidden) ================= */}
        <div className="lg:hidden flex flex-col gap-2.5 sm:gap-3">
          {/* Top Block: Celebration Suits (Left) + Stacked [Bridesmaid & Shades] (Right) */}
          <div className="grid grid-cols-12 gap-2.5 sm:gap-3 h-[290px] sm:h-[350px]">
            {/* Left: Celebration Suits (Tall Card) */}
            <div className="col-span-6 h-full">
              <a
                href={OCCASIONS.suits.link}
                className="group relative w-full h-full block rounded-xl sm:rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300"
              >
                <img
                  src={optimizeCloudinaryUrl(OCCASIONS.suits.image, 600)}
                  alt={OCCASIONS.suits.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-700 ease-out"
                />
              </a>
            </div>

            {/* Right: The Bridesmaid Collective (Top) & The Shades of Celebration (Bottom) */}
            <div className="col-span-6 flex flex-col gap-2.5 sm:gap-3 h-full">
              <a
                href={OCCASIONS.bridesmaid.link}
                className="group relative w-full flex-1 rounded-xl sm:rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300"
              >
                <img
                  src={optimizeCloudinaryUrl(OCCASIONS.bridesmaid.image, 600)}
                  alt={OCCASIONS.bridesmaid.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-700 ease-out"
                />
              </a>

              <a
                href={OCCASIONS.shades.link}
                className="group relative w-full flex-1 rounded-xl sm:rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300"
              >
                <img
                  src={optimizeCloudinaryUrl(OCCASIONS.shades.image, 600)}
                  alt={OCCASIONS.shades.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-700 ease-out"
                />
              </a>
            </div>
          </div>

          {/* Bottom Block: Wedding (Left) + Reception (Middle) + Sangeet (Right) */}
          <div className="grid grid-cols-12 gap-2.5 sm:gap-3 h-[145px] sm:h-[175px]">
            {/* Wedding: Takes 6 columns */}
            <div className="col-span-6 h-full">
              <a
                href={OCCASIONS.wedding.link}
                className="group relative w-full h-full block rounded-xl sm:rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300"
              >
                <img
                  src={optimizeCloudinaryUrl(OCCASIONS.wedding.image, 600)}
                  alt={OCCASIONS.wedding.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-700 ease-out"
                />
              </a>
            </div>

            {/* Reception: Takes 3 columns */}
            <div className="col-span-3 h-full">
              <a
                href={OCCASIONS.reception.link}
                className="group relative w-full h-full block rounded-xl sm:rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300"
              >
                <img
                  src={optimizeCloudinaryUrl(OCCASIONS.reception.image, 480)}
                  alt={OCCASIONS.reception.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-700 ease-out"
                />
              </a>
            </div>

            {/* Sangeet: Takes 3 columns */}
            <div className="col-span-3 h-full">
              <a
                href={OCCASIONS.sangeet.link}
                className="group relative w-full h-full block rounded-xl sm:rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300"
              >
                <img
                  src={optimizeCloudinaryUrl(OCCASIONS.sangeet.image, 480)}
                  alt={OCCASIONS.sangeet.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-700 ease-out"
                />
              </a>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
