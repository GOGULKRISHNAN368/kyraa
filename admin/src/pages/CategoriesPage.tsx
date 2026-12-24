import { resolveImage } from '../services/resolveImage';
import React, { useState, useEffect } from 'react';
import { STORE_URL } from '../services/adminApi';
import {
  Plus,
  Search,
  RefreshCw,
  Edit2,
  Trash2,
  Layers,
  ArrowUpDown,
  ExternalLink,
  Eye,
  EyeOff,
  ShoppingBag,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { AdminCategory } from '../types';
import { adminCategoryService } from '../services/api';
import { CategoryFormModal } from '../components/CategoryFormModal';
import { DeleteCategoryModal } from '../components/DeleteCategoryModal';

export const CategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState<AdminCategory | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<AdminCategory | null>(null);

  const fetchCategories = async () => {
    setIsLoading(true);
    try {
      const data = await adminCategoryService.getCategories();
      setCategories(data);
    } catch (err: any) {
      console.error('Failed to load categories:', err);
      showToast('Failed to load categories. Please verify backend is running.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleOpenAdd = () => {
    setCategoryToEdit(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (category: AdminCategory) => {
    setCategoryToEdit(category);
    setIsFormOpen(true);
  };

  const handleOpenDelete = (category: AdminCategory) => {
    setCategoryToDelete(category);
    setIsDeleteOpen(true);
  };

  const handleToggleStatus = async (cat: AdminCategory) => {
    try {
      const updated = await adminCategoryService.toggleStatus(cat._id, !cat.isActive);
      setCategories((prev) =>
        prev.map((c) => (c._id === cat._id ? { ...c, isActive: updated.isActive } : c))
      );
      showToast(
        `Category "${cat.name || cat.title}" is now ${updated.isActive ? 'Active' : 'Inactive'}`
      );
    } catch (err: any) {
      showToast(err.message || 'Failed to toggle status', 'error');
    }
  };

  // Filter & Search logic
  const filteredCategories = categories.filter((cat) => {
    const matchesSearch =
      (cat.name || cat.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      cat.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (cat.description || '').toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (statusFilter === 'active') return cat.isActive === true;
    if (statusFilter === 'inactive') return cat.isActive === false;
    return true;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 animate-in slide-in-from-top-4 duration-300">
          <div className="px-4 py-3 bg-gray-900 text-white rounded-xl shadow-xl flex items-center gap-2.5 text-xs font-medium border border-gray-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Categories</h1>
            <span className="text-xs bg-gray-100 text-gray-600 font-semibold px-2.5 py-0.5 rounded-full border border-gray-200">
              {categories.length} Total
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Manage your fashion collections, arched dome images, display positions, and storefront visibility.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={fetchCategories}
            disabled={isLoading}
            className="p-2.5 text-gray-500 hover:text-gray-800 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-2xs shrink-0 cursor-pointer"
            title="Refresh List"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-gray-400' : ''}`} />
          </button>

          <button
            onClick={handleOpenAdd}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#6B1D2F] hover:bg-[#521624] text-white text-xs font-semibold rounded-xl shadow-xs hover:shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ ADD CATEGORY</span>
          </button>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search category name, slug..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-hidden focus:ring-2 focus:ring-[#6B1D2F]/20 focus:border-[#6B1D2F] transition-all"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
              statusFilter === 'all'
                ? 'bg-gray-900 text-white shadow-2xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            All ({categories.length})
          </button>
          <button
            onClick={() => setStatusFilter('active')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
              statusFilter === 'active'
                ? 'bg-emerald-700 text-white shadow-2xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            Active ({categories.filter((c) => c.isActive).length})
          </button>
          <button
            onClick={() => setStatusFilter('inactive')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
              statusFilter === 'inactive'
                ? 'bg-gray-600 text-white shadow-2xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            Inactive ({categories.filter((c) => !c.isActive).length})
          </button>
        </div>
      </div>

      {/* Categories Table / Card Grid */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
        {isLoading ? (
          <div className="p-16 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-[#6B1D2F] animate-spin mx-auto" />
            <p className="text-xs text-gray-500 font-medium">Fetching categories from MongoDB Atlas...</p>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <Layers className="w-10 h-10 text-gray-300 mx-auto" />
            <h3 className="text-sm font-semibold text-gray-800">No categories found</h3>
            <p className="text-xs text-gray-400 max-w-sm mx-auto">
              {searchQuery
                ? `No results match "${searchQuery}". Try searching with a different keyword.`
                : 'Get started by creating your first category with a category image.'}
            </p>
            {!searchQuery && (
              <button
                onClick={handleOpenAdd}
                className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 bg-[#6B1D2F] text-white text-xs font-semibold rounded-xl shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ ADD CATEGORY</span>
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile Cards View (< md) */}
            <div className="block md:hidden divide-y divide-gray-100">
              {filteredCategories.map((cat) => {
                const imageUrl = cat.image?.url || cat.heroImage;
                return (
                  <div key={cat._id} className="p-4 space-y-3 hover:bg-gray-50/70 transition-colors">
                    <div className="flex gap-3.5 items-start">
                      {/* Arched Dome Thumbnail */}
                      <div className="w-16 aspect-[1/1.38] rounded-t-full rounded-b-xs overflow-hidden bg-gray-100 shadow-2xs border border-gray-200/80 shrink-0">
                        {imageUrl ? (
                          <img
                            src={resolveImage(imageUrl)}
                            alt={cat.name || cat.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[9px] text-gray-400">
                            No img
                          </div>
                        )}
                      </div>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-semibold text-gray-900 text-sm truncate">
                            {cat.name || cat.title}
                          </h3>
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-gray-100 text-gray-700 font-bold font-mono text-[11px] shrink-0">
                            #{cat.displayOrder || 0}
                          </span>
                        </div>

                        <a
                          href={`https://kyraastyle.vercel.app/collection/women/${cat.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-gray-500 hover:text-[#6B1D2F] truncate mt-0.5"
                        >
                          <span>/collection/women/{cat.slug}</span>
                          <ExternalLink className="w-3 h-3 text-gray-400 shrink-0" />
                        </a>

                        {cat.description && (
                          <p className="text-[11px] text-gray-400 line-clamp-1 mt-1">
                            {cat.description}
                          </p>
                        )}

                        <div className="mt-2 flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-gray-100 text-gray-700">
                            <ShoppingBag className="w-3 h-3 text-gray-400" />
                            <span>{cat.itemCount ?? 0} dresses</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Status & Actions Footer */}
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(cat)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                          cat.isActive
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            cat.isActive ? 'bg-emerald-500' : 'bg-gray-400'
                          }`}
                        />
                        <span>{cat.isActive ? 'Active' : 'Inactive'}</span>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(cat)}
                          className="flex items-center gap-1 px-3 py-1.5 text-gray-700 hover:text-[#6B1D2F] bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => handleOpenDelete(cat)}
                          className="flex items-center gap-1 px-3 py-1.5 text-rose-600 hover:bg-rose-50 bg-rose-50/50 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table View (>= md) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/70 border-b border-gray-200 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="py-3.5 px-5">Image (Dome Aspect)</th>
                  <th className="py-3.5 px-5">Category Name</th>
                  <th className="py-3.5 px-5">Slug / Store URL</th>
                  <th className="py-3.5 px-4 text-center">Display Order</th>
                  <th className="py-3.5 px-4 text-center">Products</th>
                  <th className="py-3.5 px-4 text-center">Visibility</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {filteredCategories.map((cat) => {
                  const imageUrl = cat.image?.url || cat.heroImage;
                  return (
                    <tr
                      key={cat._id}
                      className="hover:bg-gray-50/70 transition-colors group"
                    >
                      {/* Image Thumbnail in exact arched dome shape */}
                      <td className="py-3 px-5">
                        <div className="w-14 aspect-[1/1.38] rounded-t-full rounded-b-xs overflow-hidden bg-gray-100 shadow-2xs border border-gray-200/80 shrink-0 relative group-hover:scale-105 transition-transform duration-300">
                          {imageUrl ? (
                            <img
                              src={resolveImage(imageUrl)}
                              alt={cat.name || cat.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[9px] text-gray-400">
                              No img
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Name & Description */}
                      <td className="py-3 px-5">
                        <div className="font-semibold text-gray-900 group-hover:text-[#6B1D2F] transition-colors">
                          {cat.name || cat.title}
                        </div>
                        {cat.description && (
                          <div className="text-[11px] text-gray-400 line-clamp-1 max-w-xs mt-0.5">
                            {cat.description}
                          </div>
                        )}
                      </td>

                      {/* Slug */}
                      <td className="py-3 px-5">
                        <a
                          href={`${STORE_URL}/collection/women/${cat.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-gray-600 hover:text-[#6B1D2F] hover:underline"
                        >
                          <span>/collection/women/{cat.slug}</span>
                          <ExternalLink className="w-3 h-3 text-gray-400 shrink-0" />
                        </a>
                      </td>

                      {/* Display Order */}
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-gray-100 text-gray-700 font-bold font-mono text-xs">
                          {cat.displayOrder || 0}
                        </span>
                      </td>

                      {/* Products Count */}
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-gray-100 text-gray-700">
                          <ShoppingBag className="w-3 h-3 text-gray-400" />
                          <span>{cat.itemCount ?? 0}</span>
                        </span>
                      </td>

                      {/* Visibility Status */}
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(cat)}
                          title={`Click to ${cat.isActive ? 'Deactivate' : 'Activate'}`}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                            cat.isActive
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                              : 'bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200'
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              cat.isActive ? 'bg-emerald-500' : 'bg-gray-400'
                            }`}
                          />
                          <span>{cat.isActive ? 'Active' : 'Inactive'}</span>
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => handleOpenEdit(cat)}
                            className="p-1.5 text-gray-500 hover:text-[#6B1D2F] hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                            title="Edit Category"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleOpenDelete(cat)}
                            className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete Category"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            </div>
          </>
        )}
      </div>

      {/* Modals */}
      <CategoryFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSuccess={() => {
          setIsFormOpen(false);
          fetchCategories();
          showToast(
            categoryToEdit
              ? 'Category updated successfully!'
              : 'Category created and category image saved successfully!'
          );
        }}
        categoryToEdit={categoryToEdit}
      />

      <DeleteCategoryModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onSuccess={() => {
          fetchCategories();
          showToast('Category deleted successfully.');
        }}
        category={categoryToDelete}
      />
    </div>
  );
};
