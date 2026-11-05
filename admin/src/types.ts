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

export interface ApiResponse<T> {
  success: boolean;
  count?: number;
  data: T;
  message?: string;
  error?: string;
  hasProducts?: boolean;
  productCount?: number;
}
