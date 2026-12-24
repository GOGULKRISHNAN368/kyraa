import React from 'react';
import { fallbackBrokenImage, resolveImage } from '../utils/resolveImage';
import { interleaveProductsByCategory, useHomepageCatalog } from '../services/homepageCatalog';
import './ShopByOccasion.css';

interface OccasionCard {
  title: string;
  imageKey: string;
  link: string;
}

const OCCASIONS: Record<string, OccasionCard> = {
  suits: { title: 'Celebration Suits', imageKey: 'celebrationSuits', link: '/collection/women/kurta-sets' },
  bridesmaid: { title: 'The Bridesmaid Collective', imageKey: 'bridesmaidCollective', link: '/wedding' },
  shades: { title: 'The Shades of Celebration', imageKey: 'shadesOfCelebration', link: '/the-festive-shop' },
  wedding: { title: 'Wedding', imageKey: 'wedding', link: '/wedding' },
  reception: { title: 'Reception', imageKey: 'reception', link: '/collection/women/kurtas-sets' },
  sangeet: { title: 'Sangeet', imageKey: 'sangeet', link: '/collection/women/kurtas-sets' }
};

type OccasionKey = keyof typeof OCCASIONS;
const DESKTOP_IMAGE_WIDTH: Record<OccasionKey, number> = {
  suits: 900, bridesmaid: 900, shades: 500, wedding: 900, reception: 500, sangeet: 500
};
const MOBILE_IMAGE_WIDTH: Record<OccasionKey, number> = {
  suits: 900, bridesmaid: 500, shades: 500, wedding: 900, reception: 500, sangeet: 500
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
  })) as Record<OccasionKey, OccasionCard & { image: string; alt: string }>;
  if (mixedProducts.length < Object.keys(OCCASIONS).length || Object.values(cards).some((card) => !card.image)) return null;

  const renderTile = (key: OccasionKey, width: number) => {
    const card = cards[key];
    return (
      <a key={key} href={card.link} className={`occasion-tile occasion-tile-${key}`}>
        <img src={resolveImage(card.image, width)} alt={card.alt} onError={fallbackBrokenImage} loading="lazy" decoding="async" />
        <span className="occasion-tile-label">{card.title}</span>
      </a>
    );
  };

  return (
    <section className="py-7 sm:py-10 lg:py-14 bg-white relative overflow-hidden" id="shop-by-occasion">
      <div className="wrapperContainer">
        <div className="mb-4 sm:mb-6">
          <h2 className="font-serif text-2xl sm:text-3xl text-gray-900 tracking-wide">Shop By Occasion</h2>
        </div>
        <div className="occasion-desktop-grid">
          {(Object.keys(OCCASIONS) as OccasionKey[]).map((key) => renderTile(key, DESKTOP_IMAGE_WIDTH[key]))}
        </div>
        <div className="occasion-mobile-grid">
          {(Object.keys(OCCASIONS) as OccasionKey[]).map((key) => renderTile(key, MOBILE_IMAGE_WIDTH[key]))}
        </div>
      </div>
    </section>
  );
};
