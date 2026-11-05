import { AdminCategory, AdminBanner, ApiResponse } from '../types';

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
  /**
   * Get all banners for admin (including inactive, scheduled)
   */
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

  /**
   * Get single banner by ID
   */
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

  /**
   * Create banner with multipart form data (desktopImage, mobileImage, fields)
   */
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

  /**
   * Update banner with optional new desktop and/or mobile image files
   */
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

  /**
   * Toggle active/inactive status
   */
  async toggleStatus(id: string, isActive?: boolean): Promise<AdminBanner> {
    const res = await fetch(`${API_BASE_URL}/banners/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive })
    });
    const json: ApiResponse<AdminBanner> = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Failed to toggle banner status');
    }
    return json.data;
  },

  /**
   * Delete banner (cleans up Cloudinary assets)
   */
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
