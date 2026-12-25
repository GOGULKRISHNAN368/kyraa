export interface CategoryImage {
  url: string;
  publicId?: string;
  alt?: string;
}

export interface AdminCategory {
  _id: string;
  id?: string;
  name: string;
  title: string;
  slug: string;
  description?: string;
  image?: CategoryImage;
  heroImage?: string;
  displayOrder: number;
  isActive: boolean;
  itemCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface BannerImage {
  url: string;
  publicId?: string;
  alt?: string;
}

export interface AdminBanner {
  _id: string;
  id?: string;
  name: string;
  title?: string;
  subtitle?: string;
  buttonText?: string;
  link?: string;
  designersList?: string;
  desktopImage: BannerImage;
  mobileImage?: BannerImage;
  displayOrder: number;
  isActive: boolean;
  startDate?: string | null;
  endDate?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

// Product Types for Admin
export interface AdminProductImage {
  url: string;
  publicId?: string;
  alt?: string;
  position?: number;
  isPrimary?: boolean;
  isClothImage?: boolean;
}

export interface AdminProductColor {
  name: string;
  hex: string;
  hexCode?: string;
  image?: string;
}

export interface AdminProductSpecification {
  key?: string;
  label: string;
  value: string;
}

export interface AdminProductCollections {
  isBestSeller: boolean;
  isNewArrival: boolean;
  isFeatured: boolean;
}

export interface AdminProductStory {
  heading: string;
  description: string;
  highlights: string[];
}

export interface AdminProductCare {
  washCare: string;
  fitNote: string;
  additionalCare?: string;
}

export interface AdminProductPricing {
  sellingPrice: number;
  originalPrice: number;
  discountPercentage: number;
}

export interface AdminProduct {
  _id: string;
  productId: string;
  sku: string;
  brand: string;
  designer?: string;
  name: string;
  slug: string;
  category: string;
  categoryId?: string | null;
  categoryTitle?: string;
  subtitle?: string;
  description?: string;
  price: number;
  originalPrice: number;
  shippingAmount?: number;
  discount?: string;
  discountPercent?: number;
  pricing?: AdminProductPricing;
  rating: number;
  reviewsCount: number;
  images: AdminProductImage[];
  thumbnail?: string;
  clothImage?: string;
  hoverImage?: string;
  sizes: string[];
  sizeStock?: { size: string; stock: number; defaultStock?: boolean }[];
  colours: AdminProductColor[];
  fabric?: string;
  specifications: AdminProductSpecification[];
  productStory: AdminProductStory;
  details?: string[];
  care: AdminProductCare;
  washCare?: string;
  fit?: string;
  shippingPolicy: string[];
  availability: 'Ready to Ship' | 'Made to Order' | 'Out of Stock' | string;
  occasion?: string;
  shopByOccasions?: string[];
  stock?: number;
  badge?: string;
  tag?: string;
  collections: AdminProductCollections;
  status: 'active' | 'inactive';
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminProductStats {
  totalProducts: number;
  active: number;
  inactive: number;
  bestSellers: number;
  newArrivals: number;
  featured: number;
}

export interface ProductFilterParams {
  search?: string;
  category?: string;
  collection?: 'all' | 'best-sellers' | 'new-arrivals' | 'featured';
  status?: 'all' | 'active' | 'inactive';
  sort?: string;
  page?: number;
  limit?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  count?: number;
  total?: number;
  totalPages?: number;
  currentPage?: number;
  stats?: AdminProductStats;
  data: T;
  message?: string;
  error?: string;
  hasProducts?: boolean;
  productCount?: number;
}
