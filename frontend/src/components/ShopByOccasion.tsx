import React from 'react';
import { optimizeCloudinaryUrl } from '../utils/cloudinaryImage';
import { interleaveProductsByCategory, useHomepageCatalog } from '../services/homepageCatalog';

interface OccasionCard {
  title: string;
  imageKey: string;
  link: string;
}

const OCCASIONS: Record<string, OccasionCard> = {
  suits: {
    title: 'Celebration Suits',
    imageKey: 'celebrationSuits',
    link: '/collection/women/kurta-sets'
  },
  bridesmaid: {
    title: 'The Bridesmaid Collective',
    imageKey: 'bridesmaidCollective',
    link: '/wedding'
  },
  shades: {
    title: 'The Shades of Celebration',
    imageKey: 'shadesOfCelebration',
    link: '/the-festive-shop'
  },
  wedding: {
    title: 'Wedding',
    imageKey: 'wedding',
    link: '/wedding'
  },
  reception: {
    title: 'Reception',
    imageKey: 'reception',
    link: '/collection/women/lehengas'
  },
  sangeet: {
    title: 'Sangeet',
    imageKey: 'sangeet',
    link: '/collection/women/lehengas'
  }
};

export const ShopByOccasion: React.FC = () => {
  const { products, categories, occasionImages } = useHomepageCatalog();
  const mixedProducts = interleaveProductsByCategory(products, categories, Object.keys(OCCASIONS).length);
  const usedProductIds = new Set<string>();
  const cards = Object.fromEntries(Object.entries(OCCASIONS).map(([key, occasion], index) => {
    const configuredImage = occasionImages[occasion.imageKey];
    const configuredProduct = configuredImage && products.find((item) => !usedProductIds.has(item.id) && item.images.includes(configuredImage));
    const product = configuredProduct || mixedProducts.find((item) => !usedProductIds.has(item.id));
    if (product) usedProductIds.add(product.id);
    const image = configuredProduct ? configuredImage : product?.images[0] || '';
    return [key, { ...occasion, image, alt: product?.name || occasion.title }];
  })) as Record<string, OccasionCard & { image: string; alt: string }>;
  if (mixedProducts.length < Object.keys(OCCASIONS).length || Object.values(cards).some((card) => !card.image)) return null;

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
              href={cards.suits.link}
              className="group relative w-full h-full block rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300"
            >
              <img
                src={optimizeCloudinaryUrl(cards.suits.image, 600)}
                alt={cards.suits.alt}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-700 ease-out"
              />
            </a>
          </div>

          {/* Column 2: The Bridesmaid Collective (Top) & Wedding (Bottom) */}
          <div className="col-span-4 flex flex-col gap-3 h-full">
            <a
              href={cards.bridesmaid.link}
              className="group relative w-full flex-1 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300"
            >
              <img
                src={optimizeCloudinaryUrl(cards.bridesmaid.image, 600)}
                alt={cards.bridesmaid.alt}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-700 ease-out"
              />
            </a>

            <a
              href={cards.wedding.link}
              className="group relative w-full flex-1 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300"
            >
              <img
                src={optimizeCloudinaryUrl(cards.wedding.image, 600)}
                alt={cards.wedding.alt}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-700 ease-out"
              />
            </a>
          </div>

          {/* Column 3: The Shades of Celebration (Top) & [Reception + Sangeet] (Bottom) */}
          <div className="col-span-4 flex flex-col gap-3 h-full">
            <a
              href={cards.shades.link}
              className="group relative w-full flex-1 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300"
            >
              <img
                src={optimizeCloudinaryUrl(cards.shades.image, 600)}
                alt={cards.shades.alt}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-700 ease-out"
              />
            </a>

            <div className="flex gap-3 flex-1">
              <a
                href={cards.reception.link}
                className="group relative flex-1 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300"
              >
                <img
                  src={optimizeCloudinaryUrl(cards.reception.image, 600)}
                  alt={cards.reception.alt}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-700 ease-out"
                />
              </a>

              <a
                href={cards.sangeet.link}
                className="group relative flex-1 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300"
              >
                <img
                  src={optimizeCloudinaryUrl(cards.sangeet.image, 600)}
                  alt={cards.sangeet.alt}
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
                href={cards.suits.link}
                className="group relative w-full h-full block rounded-xl sm:rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300"
              >
                <img
                  src={optimizeCloudinaryUrl(cards.suits.image, 600)}
                  alt={cards.suits.alt}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-700 ease-out"
                />
              </a>
            </div>

            {/* Right: The Bridesmaid Collective (Top) & The Shades of Celebration (Bottom) */}
            <div className="col-span-6 flex flex-col gap-2.5 sm:gap-3 h-full">
              <a
                href={cards.bridesmaid.link}
                className="group relative w-full flex-1 rounded-xl sm:rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300"
              >
                <img
                  src={optimizeCloudinaryUrl(cards.bridesmaid.image, 600)}
                  alt={cards.bridesmaid.alt}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-700 ease-out"
                />
              </a>

              <a
                href={cards.shades.link}
                className="group relative w-full flex-1 rounded-xl sm:rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300"
              >
                <img
                  src={optimizeCloudinaryUrl(cards.shades.image, 600)}
                  alt={cards.shades.alt}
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
                href={cards.wedding.link}
                className="group relative w-full h-full block rounded-xl sm:rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300"
              >
                <img
                  src={optimizeCloudinaryUrl(cards.wedding.image, 600)}
                  alt={cards.wedding.alt}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-700 ease-out"
                />
              </a>
            </div>

            {/* Reception: Takes 3 columns */}
            <div className="col-span-3 h-full">
              <a
                href={cards.reception.link}
                className="group relative w-full h-full block rounded-xl sm:rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300"
              >
                <img
                  src={optimizeCloudinaryUrl(cards.reception.image, 600)}
                  alt={cards.reception.alt}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-700 ease-out"
                />
              </a>
            </div>

            {/* Sangeet: Takes 3 columns */}
            <div className="col-span-3 h-full">
              <a
                href={cards.sangeet.link}
                className="group relative w-full h-full block rounded-xl sm:rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300"
              >
                <img
                  src={optimizeCloudinaryUrl(cards.sangeet.image, 600)}
                  alt={cards.sangeet.alt}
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
