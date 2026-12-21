import {
  AdminCategory,
  AdminBanner,
  AdminProduct,
  AdminProductImage,
  AdminProductStats,
  ProductFilterParams,
  ApiResponse
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const adminCategoryService = {
  async getCategories(): Promise<AdminCategory[]> {
    const res = await fetch(`${API_BASE_URL}/categories/admin`, {
      headers: { 'Accept': 'application/json' }
    });
    if (!res.ok) {
      throw new Error(`Failed to load categories: ${res.statusText}`);
    }
    const json: ApiResponse<AdminCategory[]> = await res.json();
    return json.data || [];
  },

  async getCategory(id: string): Promise<AdminCategory> {
    const res = await fetch(`${API_BASE_URL}/categories/${encodeURIComponent(id)}`, {
      headers: { 'Accept': 'application/json' }
    });
    if (!res.ok) {
      throw new Error(`Failed to load category: ${res.statusText}`);
    }
    const json: ApiResponse<AdminCategory> = await res.json();
    return json.data;
  },

  async createCategory(formData: FormData): Promise<AdminCategory> {
    const res = await fetch(`${API_BASE_URL}/categories`, {
      method: 'POST',
      body: formData
    });
    const json: ApiResponse<AdminCategory> = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Failed to create category');
    }
    return json.data;
  },

  async updateCategory(id: string, formData: FormData): Promise<AdminCategory> {
    const res = await fetch(`${API_BASE_URL}/categories/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: formData
    });
    const json: ApiResponse<AdminCategory> = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Failed to update category');
    }
    return json.data;
  },

  async toggleStatus(id: string, isActive?: boolean): Promise<AdminCategory> {
    const res = await fetch(`${API_BASE_URL}/categories/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive })
    });
    const json: ApiResponse<AdminCategory> = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Failed to toggle status');
    }
    return json.data;
  },

  async deleteCategory(id: string, force = false): Promise<ApiResponse<null>> {
    const res = await fetch(`${API_BASE_URL}/categories/${encodeURIComponent(id)}${force ? '?force=true' : ''}`, {
      method: 'DELETE'
    });
    const json: ApiResponse<null> = await res.json();
    if (!res.ok || !json.success) {
      const err: any = new Error(json.error || 'Failed to delete category');
      err.hasProducts = json.hasProducts;
      err.productCount = json.productCount;
      throw err;
    }
    return json;
  }
};

export const adminBannerService = {
  async getBanners(): Promise<AdminBanner[]> {
    const res = await fetch(`${API_BASE_URL}/banners/admin`, {
      headers: { 'Accept': 'application/json' }
    });
    if (!res.ok) {
      throw new Error(`Failed to load banners: ${res.statusText}`);
    }
    const json: ApiResponse<AdminBanner[]> = await res.json();
    return json.data || [];
  },

  async getBanner(id: string): Promise<AdminBanner> {
    const res = await fetch(`${API_BASE_URL}/banners/${encodeURIComponent(id)}`, {
      headers: { 'Accept': 'application/json' }
    });
    if (!res.ok) {
      throw new Error(`Failed to load banner: ${res.statusText}`);
    }
    const json: ApiResponse<AdminBanner> = await res.json();
    return json.data;
  },

  async createBanner(formData: FormData): Promise<AdminBanner> {
    const res = await fetch(`${API_BASE_URL}/banners`, {
      method: 'POST',
      body: formData
    });
    const json: ApiResponse<AdminBanner> = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Failed to create banner');
    }
    return json.data;
  },

  async updateBanner(id: string, formData: FormData): Promise<AdminBanner> {
    const res = await fetch(`${API_BASE_URL}/banners/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: formData
    });
    const json: ApiResponse<AdminBanner> = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Failed to update banner');
    }
    return json.data;
  },

  async toggleStatus(id: string, isActive?: boolean): Promise<AdminBanner> {
    const res = await fetch(`${API_BASE_URL}/banners/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive })
    });
    const json: ApiResponse<AdminBanner> = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Failed to toggle status');
    }
    return json.data;
  },

  async deleteBanner(id: string): Promise<ApiResponse<null>> {
    const res = await fetch(`${API_BASE_URL}/banners/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
    const json: ApiResponse<null> = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Failed to delete banner');
    }
    return json;
  }
};

export const adminProductService = {
  /**
   * Fetch all products for admin with stats and filters
   * Has automatic fallback to /products endpoint if /products/admin is not yet deployed on backend
   */
  async getProducts(params?: ProductFilterParams): Promise<ApiResponse<AdminProduct[]>> {
    const adminUrl = new URL(`${API_BASE_URL}/products/admin`);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          adminUrl.searchParams.append(key, String(value));
        }
      });
    }

    try {
      const res = await fetch(adminUrl.toString(), {
        headers: { 'Accept': 'application/json' }
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fall through to fallback
    }

    // Fallback: Fetch directly from /products endpoint
    const fallbackUrl = new URL(`${API_BASE_URL}/products`);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '' && key !== 'collection') {
          fallbackUrl.searchParams.append(key, String(value));
        }
      });
    }
    fallbackUrl.searchParams.set('limit', '100');
    fallbackUrl.searchParams.set('includeInactive', 'true');

    const res = await fetch(fallbackUrl.toString(), {
      headers: { 'Accept': 'application/json' }
    });
    if (!res.ok) {
      throw new Error(`Failed to load products: ${res.statusText}`);
    }
    const json = await res.json();
    let products: AdminProduct[] = json.data || [];

    // Client-side collection filtering
    if (params?.collection && params.collection !== 'all') {
      if (params.collection === 'best-sellers') {
        products = products.filter((p) => p.collections?.isBestSeller);
      } else if (params.collection === 'new-arrivals') {
        products = products.filter((p) => p.collections?.isNewArrival || p.badge?.toLowerCase() === 'new arrival' || p.tag?.toUpperCase() === 'NEW ARRIVAL');
      } else if (params.collection === 'featured') {
        products = products.filter((p) => p.collections?.isFeatured);
      }
    }

    const allProducts = json.data || [];
    const stats: AdminProductStats = {
      totalProducts: json.total || allProducts.length,
      active: allProducts.filter((p: any) => p.status !== 'inactive').length,
      inactive: allProducts.filter((p: any) => p.status === 'inactive').length,
      bestSellers: allProducts.filter((p: any) => p.collections?.isBestSeller).length,
      newArrivals: allProducts.filter((p: any) => p.collections?.isNewArrival).length,
      featured: allProducts.filter((p: any) => p.collections?.isFeatured).length
    };

    return {
      success: true,
      data: products,
      total: products.length,
      totalPages: 1,
      currentPage: 1,
      stats
    };
  },

  /**
   * Fetch single product by ID or slug
   */
  async getProduct(id: string): Promise<AdminProduct> {
    const res = await fetch(`${API_BASE_URL}/products/${encodeURIComponent(id)}`, {
      headers: { 'Accept': 'application/json' }
    });
    if (!res.ok) {
      throw new Error(`Failed to load product: ${res.statusText}`);
    }
    const json: ApiResponse<AdminProduct> = await res.json();
    return json.data;
  },

  /**
   * Create new product
   */
  async createProduct(productData: Partial<AdminProduct>): Promise<AdminProduct> {
    const res = await fetch(`${API_BASE_URL}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData)
    });
    const json: ApiResponse<AdminProduct> = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Failed to create product');
    }
    return json.data;
  },

  /**
   * Update existing product
   */
  async updateProduct(id: string, productData: Partial<AdminProduct>): Promise<AdminProduct> {
    const res = await fetch(`${API_BASE_URL}/products/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData)
    });
    const json: ApiResponse<AdminProduct> = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Failed to update product');
    }
    return json.data;
  },

  /**
   * Quick toggle product status (active/inactive)
   */
  async toggleStatus(id: string, status?: 'active' | 'inactive'): Promise<AdminProduct> {
    const res = await fetch(`${API_BASE_URL}/products/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    const json: ApiResponse<AdminProduct> = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Failed to toggle status');
    }
    return json.data;
  },

  /**
   * Delete product
   */
  async deleteProduct(id: string): Promise<ApiResponse<null>> {
    const res = await fetch(`${API_BASE_URL}/products/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
    const json: ApiResponse<null> = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Failed to delete product');
    }
    return json;
  },

  /**
   * Upload multiple images directly to Cloudinary folder kyraastyle/products/{categorySlug}/{productSlug}
   */
  async uploadImages(
    files: File[],
    categorySlug: string,
    productSlug: string
  ): Promise<AdminProductImage[]> {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('images', file);
    });
    formData.append('categorySlug', categorySlug);
    formData.append('productSlug', productSlug);

    const res = await fetch(`${API_BASE_URL}/upload/multiple`, {
      method: 'POST',
      body: formData
    });
    
    if (res.status === 404) {
      throw new Error(
        "Backend endpoint '/api/upload/multiple' is not yet deployed on Render. In your Render Dashboard (dashboard.render.com), go to 'kyraa-backend' and click 'Manual Deploy' -> 'Deploy latest commit' to update the backend service."
      );
    }

    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Image upload to Cloudinary failed');
    }
    return json.data || [];
  }
};
