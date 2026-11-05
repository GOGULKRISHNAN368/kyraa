import { AdminCategory, ApiResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const adminCategoryService = {
  /**
   * Get all categories for admin (including inactive)
   */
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

  /**
   * Get single category by ID or slug
   */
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

  /**
   * Create category with multipart form data (image file + fields)
   */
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

  /**
   * Update category with optional new image file
   */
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

  /**
   * Toggle active/inactive status
   */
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

  /**
   * Delete category
   */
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
