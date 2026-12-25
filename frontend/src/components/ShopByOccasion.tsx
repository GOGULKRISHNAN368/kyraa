import React from 'react';
import { Link } from 'react-router-dom';
import { fallbackBrokenImage, resolveImage } from '../utils/resolveImage';
import { interleaveProductsByCategory, useHomepageCatalog } from '../services/homepageCatalog';
import { OCCASION_PAGES } from '../data/occasionPages';
import './ShopByOccasion.css';

interface OccasionCard {
  title: string;
  imageKey: string;
  link: string;
  shopOccasion: string;
}

const OCCASIONS: Record<string, OccasionCard> = {
  suits: { title: OCCASION_PAGES['celebration-suits'].title, imageKey: 'celebrationSuits', link: '/occasion/celebration-suits', shopOccasion: OCCASION_PAGES['celebration-suits'].shopOccasion },
  bridesmaid: { title: OCCASION_PAGES['bridesmaid-collective'].title, imageKey: 'bridesmaidCollective', link: '/occasion/bridesmaid-collective', shopOccasion: OCCASION_PAGES['bridesmaid-collective'].shopOccasion },
  shades: { title: OCCASION_PAGES['shades-of-celebration'].title, imageKey: 'shadesOfCelebration', link: '/occasion/shades-of-celebration', shopOccasion: OCCASION_PAGES['shades-of-celebration'].shopOccasion },
  wedding: { title: OCCASION_PAGES.wedding.title, imageKey: 'wedding', link: '/occasion/wedding', shopOccasion: OCCASION_PAGES.wedding.shopOccasion },
  reception: { title: OCCASION_PAGES.reception.title, imageKey: 'reception', link: '/occasion/reception', shopOccasion: OCCASION_PAGES.reception.shopOccasion },
  sangeet: { title: OCCASION_PAGES.sangeet.title, imageKey: 'sangeet', link: '/occasion/sangeet', shopOccasion: OCCASION_PAGES.sangeet.shopOccasion }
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
    const configuredProduct = configuredImage && products.find((item) => !usedProductIds.has(item.id) && item.shopByOccasions?.includes(occasion.shopOccasion) && item.images.includes(configuredImage));
    const assignedProduct = products.find((item) => !usedProductIds.has(item.id) && item.shopByOccasions?.includes(occasion.shopOccasion));
    const product = configuredProduct || assignedProduct || mixedProducts.find((item) => !usedProductIds.has(item.id));
    if (product) usedProductIds.add(product.id);
    const image = configuredProduct ? configuredImage : product?.images[0] || '';
    return [key, { ...occasion, image, alt: product?.name || occasion.title }];
  })) as Record<OccasionKey, OccasionCard & { image: string; alt: string }>;
  if (mixedProducts.length < Object.keys(OCCASIONS).length || Object.values(cards).some((card) => !card.image)) return null;

  const renderTile = (key: OccasionKey, width: number) => {
    const card = cards[key];
    return (
      <Link key={key} to={card.link} className={`occasion-tile occasion-tile-${key}`}>
        <img src={resolveImage(card.image, width)} alt={card.alt} onError={fallbackBrokenImage} loading="lazy" decoding="async" />
        <span className="occasion-tile-label">{card.title}</span>
      </Link>
    );
  };

  return (
    <section className="mobile-home-section py-7 sm:py-10 lg:py-14 bg-white relative overflow-hidden" id="shop-by-occasion">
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
