import { Product, CategoryMeta } from '../types/product';
import {
  CATEGORIES as fallbackCategories,
  PRODUCTS as fallbackProducts,
  getProductsByCategory as getLocalByCategory,
  getProductBySlug as getLocalBySlug,
  getCategoryMeta as getLocalCategoryMeta,
  getRelatedProducts as getLocalRelated
} from '../data/productsData';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export interface ProductFilterParams {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  size?: string;
  colour?: string;
  fabric?: string;
  occasion?: string;
  availability?: string;
  discount?: number;
  sort?: string;
  search?: string;
  page?: number;
  limit?: number;
}

// Transform backend MongoDB document to frontend Product interface if needed
function normalizeProduct(doc: any): Product {
  const rawImages = doc.images || [];
  const imageUrls: string[] = rawImages.map((img: any) =>
    typeof img === 'string' ? img : img.url || ''
  ).filter(Boolean);

  return {
    id: doc.productId || doc.id || doc._id,
    name: doc.name,
    slug: doc.slug,
    category: doc.category,
    categoryTitle: doc.categoryTitle || '',
    designer: doc.designer || 'KYRAA ATELIER',
    subtitle: doc.subtitle || '',
    description: doc.description || '',
    price: Number(doc.price),
    originalPrice: Number(doc.originalPrice),
    discountPercent: Number(doc.discountPercent || 0),
    rating: Number(doc.rating || 5.0),
    reviewsCount: Number(doc.reviewsCount || 40),
    images: imageUrls.length > 0 ? imageUrls : [doc.thumbnail || '/images/bestsellers/newarrival1.jpg'],
    sizes: doc.sizes || ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colours: doc.colours || [{ name: 'Royal Crimson', hex: '#8B0000' }],
    fabric: doc.fabric || '',
    occasion: doc.occasion || 'Festive',
    stock: doc.stock ?? 20,
    availability: doc.availability || 'Ready to Ship',
    tag: doc.tag || 'READY TO SHIP',
    details: doc.details || [],
    specifications: doc.specifications || [],
    washCare: doc.washCare || 'Strictly Dry Clean Only.',
    fit: doc.fit || 'Tailored couture fit. True to luxury size standards.'
  };
}

export const productService = {
  /**
   * Fetch products with query filters from backend MongoDB
   */
  async getProducts(params?: ProductFilterParams): Promise<Product[]> {
    try {
      const url = new URL(`${API_BASE_URL}/products`);
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== '') {
            url.searchParams.append(key, String(value));
          }
        });
      }

      const response = await fetch(url.toString(), {
        headers: { 'Accept': 'application/json' }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      if (result.success && Array.isArray(result.data)) {
        return result.data.map(normalizeProduct);
      }
    } catch (err) {
      console.warn('[ProductService] Backend API unreachable, using local data fallback:', err);
    }

    // Graceful fallback to existing local dataset
    if (params?.category) {
      return getLocalByCategory(params.category);
    }
    return fallbackProducts;
  },

  /**
   * Fetch single product by slug or productId
   */
  async getProductBySlug(slug: string): Promise<Product | undefined> {
    try {
      const response = await fetch(`${API_BASE_URL}/products/slug/${encodeURIComponent(slug)}`, {
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data) {
          return normalizeProduct(result.data);
        }
      }
    } catch (err) {
      console.warn(`[ProductService] Failed to fetch product '${slug}' from API, falling back:`, err);
    }

    return getLocalBySlug(slug);
  },

  /**
   * Fetch related products for a product
   */
  async getRelatedProducts(productId: string, limit = 8): Promise<Product[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/products/${encodeURIComponent(productId)}/related?limit=${limit}`, {
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) {
          return result.data.map(normalizeProduct);
        }
      }
    } catch (err) {
      console.warn('[ProductService] Failed to fetch related products from API, falling back:', err);
    }

    const currentLocal = getLocalBySlug(productId) || fallbackProducts.find(p => p.id === productId);
    if (currentLocal) {
      return getLocalRelated(currentLocal, limit);
    }
    return fallbackProducts.slice(0, limit);
  },

  /**
   * Fetch all categories
   */
  async getCategories(): Promise<CategoryMeta[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/categories`, {
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) {
          return result.data.map((c: any) => ({
            slug: c.slug,
            name: c.name || c.title,
            title: c.title || c.name,
            heroImage: c.image?.url || c.heroImage || '',
            description: c.description || '',
            displayOrder: c.displayOrder || 0,
            isActive: c.isActive !== false,
            itemCount: c.itemCount || 10
          }));
        }
      }
    } catch (err) {
      console.warn('[ProductService] Failed to fetch categories from API, falling back:', err);
    }

    return fallbackCategories;
  },

  /**
   * Fetch single category metadata
   */
  async getCategoryBySlug(slug: string): Promise<CategoryMeta | undefined> {
    try {
      const response = await fetch(`${API_BASE_URL}/categories/${encodeURIComponent(slug)}`, {
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data) {
          return {
            slug: result.data.slug,
            title: result.data.title,
            heroImage: result.data.heroImage,
            description: result.data.description,
            itemCount: result.data.itemCount || 10
          };
        }
      }
    } catch (err) {
      console.warn(`[ProductService] Failed to fetch category '${slug}' from API, falling back:`, err);
    }

    return getLocalCategoryMeta(slug);
  }
};

