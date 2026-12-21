import { Product, CategoryMeta } from '../types/product';
import { API_BASE_URL, apiUrl } from './apiConfig';
import PRODUCT_BADGES from '../../../shared/productBadges.json';

type LocalProductsModule = typeof import('../data/productsData');
let localProductsPromise: Promise<LocalProductsModule> | null = null;

function loadLocalProductsData(): Promise<LocalProductsModule> {
  if (!localProductsPromise) {
    localProductsPromise = import('../data/productsData');
  }
  return localProductsPromise;
}

export interface ProductFilterParams {
  category?: string;
  collection?: 'best-sellers' | 'new-arrivals' | 'featured';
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

// Transform backend MongoDB document to frontend Product interface with 100% UI fidelity
export function normalizeProduct(doc: any): Product {
  const rawImages = doc.images || [];
  let imageUrls: string[] = [];

  if (Array.isArray(rawImages)) {
    // Sort so primary image is first
    const sorted = [...rawImages].sort((a, b) => {
      if (a?.isPrimary) return -1;
      if (b?.isPrimary) return 1;
      return (a?.position || 1) - (b?.position || 1);
    });

    imageUrls = sorted
      .map((img: any) => (typeof img === 'string' ? img : img?.url || ''))
      .filter(Boolean);
  }

  if (imageUrls.length === 0 && doc.thumbnail) {
    imageUrls.push(doc.thumbnail);
  }
  if (imageUrls.length === 0) {
    imageUrls.push('/images/bestsellers/newarrival1.jpg');
  }

  // Specifications normalizer
  const specs = Array.isArray(doc.specifications)
    ? doc.specifications.map((s: any) => ({
        label: s.label || s.key || 'Specification',
        value: s.value || ''
      }))
    : [];

  // Colors normalizer
  const colours = Array.isArray(doc.colours) && doc.colours.length > 0
    ? doc.colours.map((c: any) => ({
        name: c.name || 'Couture Shade',
        hex: c.hex || c.hexCode || '#1B4D3E'
      }))
    : [{ name: 'Emerald Green', hex: '#1B4D3E' }];

  // Highlights / details
  const highlights =
    doc.productStory?.highlights && doc.productStory.highlights.length > 0
      ? doc.productStory.highlights
      : Array.isArray(doc.details) && doc.details.length > 0
      ? doc.details
      : [];

  // Find designated cloth/hover image
  let clothImg = doc.clothImage || doc.hoverImage || '';
  if (!clothImg && Array.isArray(rawImages)) {
    const designatedCloth = rawImages.find((img: any) => img?.isClothImage);
    if (designatedCloth) {
      clothImg = typeof designatedCloth === 'string' ? designatedCloth : designatedCloth.url;
    } else if (imageUrls.length > 1) {
      clothImg = imageUrls[1];
    } else {
      clothImg = imageUrls[0] || '';
    }
  }
  if (!clothImg) {
    clothImg = imageUrls[1] || imageUrls[0] || '';
  }

  const selling = Number(doc.price || doc.pricing?.sellingPrice || 0);
  const original = Number(doc.originalPrice || doc.pricing?.originalPrice || selling);
  const discount =
    Number(doc.discountPercent || doc.pricing?.discountPercentage) ||
    (original > selling ? Math.round(((original - selling) / original) * 100) : 0);

  return {
    id: doc.productId || doc.id || doc._id,
    name: doc.name,
    slug: doc.slug,
    category: doc.category,
    categoryTitle: doc.categoryTitle || doc.category || '',
    brand: doc.brand || doc.designer || 'KYRAA ATELIER',
    designer: doc.designer || doc.brand || 'KYRAA ATELIER',
    subtitle: doc.subtitle || '',
    description: doc.productStory?.description || doc.description || '',
    price: selling,
    originalPrice: original,
    discountPercent: discount,
    rating: Number(doc.rating || 5.0),
    reviewsCount: Number(doc.reviewsCount || 42),
    images: imageUrls,
    clothImage: clothImg,
    hoverImage: clothImg,
    sizes: Array.isArray(doc.sizes) && doc.sizes.length > 0 ? doc.sizes : ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colours,
    fabric: doc.fabric || specs.find((s: any) => s.label.toLowerCase().includes('fabric'))?.value || 'Handloom Silk',
    occasion: doc.occasion || 'Festive',
    stock: doc.stock ?? 20,
    availability: doc.availability || 'Ready to Ship',
    tag: normalizeProductBadge(doc.badge !== undefined && doc.badge !== null ? doc.badge : doc.tag),
    details: highlights,
    specifications: specs,
    productStory: doc.productStory || {
      heading: 'Product Story & Design Inspiration',
      description: doc.description || '',
      highlights
    },
    care: doc.care || {
      washCare: doc.washCare || 'Strictly Dry Clean Only.',
      fitNote: doc.fit || 'Tailored couture fit. True to luxury size standards.'
    },
    washCare: doc.care?.washCare || doc.washCare || 'Strictly Dry Clean Only. Store wrapped in the complimentary pure cotton muslin garment bag away from direct sunlight.',
    fit: doc.care?.fitNote || doc.fit || 'Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement.',
    shippingPolicy: Array.isArray(doc.shippingPolicy) && doc.shippingPolicy.length > 0
      ? doc.shippingPolicy
      : [
          'Complimentary air express shipping on all domestic orders across India.',
          'Ready-to-ship garments dispatch within 24 to 48 business hours.',
          'Made-to-order couture takes 10 to 14 days for hand-embroidery and tailoring.',
          'Return or exchange within 7 days of delivery with original tags intact.'
        ],
    collections: doc.collections || {
      isBestSeller: false,
      isNewArrival: false,
      isFeatured: false
    }
  };
}

const normalizeProductBadge = (value: unknown): string => {
  const clean = String(value ?? '').trim();
  if (!clean || clean.toLowerCase() === 'none') return '';
  const badge = PRODUCT_BADGES.find((option) => option.toLowerCase() === clean.toLowerCase());
  return (badge || clean).toUpperCase();
};

export const productService = {
  /**
   * Fetch products with query filters from backend MongoDB
   */
  async getProducts(params?: ProductFilterParams): Promise<Product[]> {
    try {
      const url = apiUrl('/products');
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

    // Graceful fallback to existing local dataset (loaded lazily only if API is unreachable)
    const localData = await loadLocalProductsData();
    if (params?.category) {
      return localData.getProductsByCategory(params.category);
    }
    return localData.PRODUCTS;
  },

  /**
   * Fetch Best Sellers collection from MongoDB (supports category tabs)
   */
  async getBestSellers(category?: string): Promise<Product[]> {
    try {
      const url = apiUrl('/products/collections/best-sellers');
      if (category && category !== 'all') {
        url.searchParams.append('category', category);
      }
      url.searchParams.append('limit', '20');

      const response = await fetch(url.toString(), {
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) {
          return result.data.map(normalizeProduct);
        }
      }
    } catch (err) {
      console.warn('[ProductService] Failed to fetch Best Sellers from API:', err);
    }
    return [];
  },

  /**
   * Fetch New Arrivals collection from MongoDB
   */
  async getNewArrivals(): Promise<Product[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/products/collections/new-arrivals?limit=20`, {
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) {
          return result.data.map(normalizeProduct);
        }
      }
    } catch (err) {
      console.warn('[ProductService] Failed to fetch New Arrivals from API:', err);
    }
    return [];
  },

  /**
   * Fetch Featured Designs collection from MongoDB
   */
  async getFeaturedProducts(): Promise<Product[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/products/collections/featured?limit=12`, {
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) {
          return result.data.map(normalizeProduct);
        }
      }
    } catch (err) {
      console.warn('[ProductService] Failed to fetch Featured Designs from API:', err);
    }
    return [];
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

    const localData = await loadLocalProductsData();
    return localData.getProductBySlug(slug);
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

    const localData = await loadLocalProductsData();
    const currentLocal =
      localData.getProductBySlug(productId) || localData.PRODUCTS.find((p) => p.id === productId);
    if (currentLocal) {
      return localData.getRelatedProducts(currentLocal, limit);
    }
    return localData.PRODUCTS.slice(0, limit);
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

    const localData = await loadLocalProductsData();
    return localData.CATEGORIES;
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

    const localData = await loadLocalProductsData();
    return localData.getCategoryMeta(slug);
  }
};
