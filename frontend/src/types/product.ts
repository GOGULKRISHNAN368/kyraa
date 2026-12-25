export type ProductCategory = string;

export type ProductSize = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  createdAt?: string;
  name: string;
  category: ProductCategory;
  categoryTitle: string;
  designer: string;
  subtitle: string;
  price: number;
  originalPrice: number;
  shippingAmount?: number;
  discountPercent: number;
  rating: number;
  reviewsCount: number;
  images: string[]; // [Front view, Back view, Side view, Fabric/Detail close-up, Styled pose]
  sizes: ProductSize[];
  colours: ProductColor[];
  description: string;
  fabric: string;
  details: string[];
  specifications: ProductSpecification[];
  washCare: string;
  fit: string;
  availability: 'In Stock' | 'Ready to Ship' | 'Made to Order';
  occasion: 'Wedding' | 'Reception' | 'Sangeet' | 'Festive' | 'Evening' | 'Cocktail' | 'Casual';
  shopByOccasions?: string[];
  tag?: 'BESTSELLER' | 'NEW ARRIVAL' | 'READY TO SHIP' | 'TRENDING' | 'LIMITED EDITION' | string;
  stock?: number;
  sizeStock?: { size: string; stock: number; defaultStock?: boolean }[];
  clothImage?: string;
  hoverImage?: string;
  brand?: string;
  shippingPolicy?: string[];
  collections?: {
    isBestSeller?: boolean;
    isNewArrival?: boolean;
    isFeatured?: boolean;
  };
  productStory?: {
    heading?: string;
    description?: string;
    highlights?: string[];
  };
  care?: {
    washCare?: string;
    fitNote?: string;
    additionalCare?: string;
  };
}

export interface CategoryMeta {
  slug: string;
  name?: string;
  title: string;
  heroImage: string;
  description: string;
  itemCount: number;
  displayOrder?: number;
  isActive?: boolean;
}

