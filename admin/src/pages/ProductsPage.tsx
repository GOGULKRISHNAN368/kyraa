import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  Sparkles,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Layers,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Loader2,
  ShoppingBag
} from 'lucide-react';
import { AdminProduct, AdminCategory, AdminProductStats } from '../types';
import { adminProductService, adminCategoryService } from '../services/api';
import { ProductFormModal } from '../components/ProductFormModal';
import { DeleteProductModal } from '../components/DeleteProductModal';

export const ProductsPage: React.FC = () => {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [stats, setStats] = useState<AdminProductStats>({
    totalProducts: 0,
    active: 0,
    inactive: 0,
    bestSellers: 0,
    newArrivals: 0,
    featured: 0
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedCollection, setSelectedCollection] = useState<'all' | 'best-sellers' | 'new-arrivals' | 'featured'>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'active' | 'inactive'>('all');

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<AdminProduct | null>(null);

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<AdminProduct | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Load Categories once
  useEffect(() => {
    adminCategoryService
      .getCategories()
      .then((data) => setCategories(data))
      .catch((err) => console.error('Failed to load categories', err));
  }, []);

  // Fetch Products
  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminProductService.getProducts({
        search: searchQuery,
        category: selectedCategory,
        collection: selectedCollection,
        status: selectedStatus,
        page: currentPage,
        limit: 25
      });

      if (res.success) {
        setProducts(res.data || []);
        setTotalPages(res.totalPages || 1);
        setTotalCount(res.total || 0);
        if (res.stats) {
          setStats(res.stats);
        }
      }
    } catch (err) {
      console.error('Failed to load products', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [searchQuery, selectedCategory, selectedCollection, selectedStatus, currentPage]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadProducts();
  };

  // Status Toggle
  const handleToggleStatus = async (product: AdminProduct) => {
    try {
      const nextStatus = product.status === 'active' ? 'inactive' : 'active';
      const updated = await adminProductService.toggleStatus(product._id || product.productId, nextStatus);
      setProducts((prev) =>
        prev.map((p) => (p._id === product._id ? { ...p, status: updated.status } : p))
      );
      if (updated.status === 'active') {
        setStats((s) => ({ ...s, active: s.active + 1, inactive: Math.max(0, s.inactive - 1) }));
      } else {
        setStats((s) => ({ ...s, active: Math.max(0, s.active - 1), inactive: s.inactive + 1 }));
      }
    } catch (err) {
      console.error('Failed to toggle status', err);
    }
  };

  // Delete Action
  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    setIsDeleting(true);
    try {
      await adminProductService.deleteProduct(productToDelete._id || productToDelete.productId);
      setIsDeleteOpen(false);
      setProductToDelete(null);
      loadProducts();
    } catch (err) {
      console.error('Failed to delete product', err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6">
      {/* ================= 1. HEADER & ACTION BUTTONS ================= */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-gray-950">
              Dress & Product Management
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#6B1D2F]/10 text-[#6B1D2F]">
              {totalCount} Total
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 mt-1 font-light">
            Manage your catalog dresses, Cloudinary photo galleries, specifications and homepage placements.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-2.5 rounded-xl border border-gray-200 text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
            title="Refresh Catalog"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => {
              setSelectedProduct(null);
              setIsFormOpen(true);
            }}
            className="px-5 py-2.5 bg-[#6B1D2F] hover:bg-[#521422] text-white rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-98"
          >
            <Plus className="w-4 h-4" />
            <span>+ ADD DRESS</span>
          </button>
        </div>
      </div>

      {/* ================= 2. STATS OVERVIEW CARDS ================= */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-3.5 bg-white rounded-xl border border-gray-200/80 shadow-xs">
          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Total Catalog</span>
          <span className="text-xl font-bold text-gray-900 mt-1 block">{stats.totalProducts}</span>
        </div>

        <div className="p-3.5 bg-white rounded-xl border border-gray-200/80 shadow-xs">
          <span className="text-[10px] font-semibold text-emerald-600 uppercase tracking-wider block">Active Live</span>
          <span className="text-xl font-bold text-emerald-700 mt-1 block">{stats.active}</span>
        </div>

        <div className="p-3.5 bg-white rounded-xl border border-gray-200/80 shadow-xs">
          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Inactive</span>
          <span className="text-xl font-bold text-gray-600 mt-1 block">{stats.inactive}</span>
        </div>

        <div className="p-3.5 bg-white rounded-xl border border-gray-200/80 shadow-xs">
          <span className="text-[10px] font-semibold text-amber-600 uppercase tracking-wider block">Best Sellers</span>
          <span className="text-xl font-bold text-amber-700 mt-1 block">{stats.bestSellers}</span>
        </div>

        <div className="p-3.5 bg-white rounded-xl border border-gray-200/80 shadow-xs">
          <span className="text-[10px] font-semibold text-sky-600 uppercase tracking-wider block">New Arrivals</span>
          <span className="text-xl font-bold text-sky-700 mt-1 block">{stats.newArrivals}</span>
        </div>

        <div className="p-3.5 bg-white rounded-xl border border-gray-200/80 shadow-xs">
          <span className="text-[10px] font-semibold text-purple-600 uppercase tracking-wider block">Featured</span>
          <span className="text-xl font-bold text-purple-700 mt-1 block">{stats.featured}</span>
        </div>
      </div>

      {/* ================= 3. SEARCH & FILTERS BAR ================= */}
      <div className="p-4 bg-white rounded-2xl border border-gray-200/80 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          {/* Search Box */}
          <div className="sm:col-span-5 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by dress name, brand, SKU or fabric..."
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:bg-white focus:outline-hidden focus:border-[#6B1D2F] transition-colors"
            />
          </div>

          {/* Category Filter */}
          <div className="sm:col-span-3">
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-700 focus:bg-white focus:outline-hidden"
            >
              <option value="all">All Categories ({categories.length})</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name || c.title}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="sm:col-span-2">
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value as any);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-700 focus:bg-white focus:outline-hidden"
            >
              <option value="all">All Status</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>

          {/* Collection Pills Filter */}
          <div className="sm:col-span-2 flex justify-end">
            <select
              value={selectedCollection}
              onChange={(e) => {
                setSelectedCollection(e.target.value as any);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-800 focus:bg-white focus:outline-hidden"
            >
              <option value="all">All Collections</option>
              <option value="best-sellers">Best Sellers</option>
              <option value="new-arrivals">New Arrivals</option>
              <option value="featured">Featured Designs</option>
            </select>
          </div>
        </div>
      </div>

      {/* ================= 4. PRODUCTS DATA TABLE ================= */}
      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            {/* Table Header */}
            <thead className="bg-[#FAF8F5] border-b border-gray-200 text-gray-700 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3.5 px-4">Image</th>
                <th className="py-3.5 px-4">Brand</th>
                <th className="py-3.5 px-4">Product Name & SKU</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Selling Price</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-3 text-center">Best Seller</th>
                <th className="py-3.5 px-3 text-center">New Arrival</th>
                <th className="py-3.5 px-3 text-center">Featured</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={10} className="py-16 text-center text-gray-400">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#6B1D2F] mb-2" />
                    <span>Loading products catalog from MongoDB...</span>
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-16 text-center text-gray-500">
                    <ShoppingBag className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                    <p className="font-semibold text-gray-700">No dresses match your filters</p>
                    <p className="text-xs text-gray-400 mt-1">Try resetting the category or search keywords.</p>
                  </td>
                </tr>
              ) : (
                products.map((item) => {
                  const thumbnail =
                    item.images?.find((img) => img.isPrimary)?.url ||
                    item.images?.[0]?.url ||
                    item.thumbnail ||
                    '';

                  const price = Number(item.price) || Number(item.pricing?.sellingPrice) || 0;
                  const origPrice = Number(item.originalPrice) || Number(item.pricing?.originalPrice) || price;
                  const discountPct =
                    item.discountPercent ||
                    (origPrice > price ? Math.round(((origPrice - price) / origPrice) * 100) : 0);

                  return (
                    <tr key={item._id || item.productId} className="hover:bg-amber-50/20 transition-colors">
                      {/* Image Thumbnail */}
                      <td className="py-3 px-4">
                        <div className="relative w-12 h-16 rounded-lg overflow-hidden bg-gray-100 border border-gray-200 shrink-0">
                          {thumbnail ? (
                            <img
                              src={thumbnail}
                              alt={item.name}
                              className="w-full h-full object-cover object-top"
                              loading="lazy"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400">
                              No Img
                            </div>
                          )}
                          {item.images && item.images.length > 1 && (
                            <span className="absolute bottom-1 right-1 bg-black/70 text-white text-[9px] font-mono px-1 rounded-xs">
                              +{item.images.length}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Brand */}
                      <td className="py-3 px-4 font-semibold text-[#8c6b3e] uppercase tracking-wide text-[11px] whitespace-nowrap">
                        {item.brand || item.designer || 'KYRAA ATELIER'}
                      </td>

                      {/* Name & SKU */}
                      <td className="py-3 px-4 max-w-xs">
                        <div className="font-semibold text-gray-950 truncate" title={item.name}>
                          {item.name}
                        </div>
                        <div className="text-[11px] text-gray-400 font-mono flex items-center gap-1.5 mt-0.5">
                          <span>SKU: {item.sku || item.productId}</span>
                          <span>•</span>
                          <span className="text-gray-400">{item.availability || 'Ready to Ship'}</span>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-gray-100 text-gray-800 border border-gray-200">
                          {item.categoryTitle || item.category}
                        </span>
                      </td>

                      {/* Price */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-bold text-gray-900 font-sans">
                          ₹{price.toLocaleString('en-IN')}
                        </div>
                        {discountPct > 0 && (
                          <div className="text-[10px] text-gray-400 flex items-center gap-1">
                            <span className="line-through">₹{origPrice.toLocaleString('en-IN')}</span>
                            <span className="text-emerald-700 font-semibold">({discountPct}% off)</span>
                          </div>
                        )}
                      </td>

                      {/* Status Toggle */}
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <button
                          onClick={() => handleToggleStatus(item)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                            item.status === 'active'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                              : 'bg-gray-100 text-gray-500 border border-gray-200 hover:bg-gray-200'
                          }`}
                        >
                          {item.status === 'active' ? (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Active
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3 text-gray-400" /> Inactive
                            </>
                          )}
                        </button>
                      </td>

                      {/* Best Seller Pill */}
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        {item.collections?.isBestSeller ? (
                          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                            ★ Yes
                          </span>
                        ) : (
                          <span className="text-gray-300 text-xs">—</span>
                        )}
                      </td>

                      {/* New Arrival Pill */}
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        {item.collections?.isNewArrival ? (
                          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-sky-100 text-sky-800 border border-sky-200">
                            ✦ Yes
                          </span>
                        ) : (
                          <span className="text-gray-300 text-xs">—</span>
                        )}
                      </td>

                      {/* Featured Pill */}
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        {item.collections?.isFeatured ? (
                          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                            ◆ Yes
                          </span>
                        ) : (
                          <span className="text-gray-300 text-xs">—</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* View on Storefront */}
                          <a
                            href={`https://kyraastyle.vercel.app/product/${item.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors"
                            title="View on Customer Store"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>

                          {/* Edit */}
                          <button
                            onClick={() => {
                              setSelectedProduct(item);
                              setIsFormOpen(true);
                            }}
                            className="p-1.5 text-gray-500 hover:text-[#6B1D2F] rounded-lg hover:bg-[#6B1D2F]/10 transition-colors"
                            title="Edit Dress"
                          >
                            <Edit className="w-4 h-4" />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => {
                              setProductToDelete(item);
                              setIsDeleteOpen(true);
                            }}
                            className="p-1.5 text-gray-500 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                            title="Delete Dress"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500 bg-[#FAF8F5]">
            <span>
              Showing Page <strong className="text-gray-900">{currentPage}</strong> of{' '}
              <strong className="text-gray-900">{totalPages}</strong> ({totalCount} items)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-30 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-30 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <ProductFormModal
        isOpen={isFormOpen}
        product={selectedProduct}
        categories={categories}
        onClose={() => {
          setIsFormOpen(false);
          setSelectedProduct(null);
        }}
        onSuccess={() => {
          loadProducts();
        }}
      />

      {/* Delete Confirmation Modal */}
      {productToDelete && (
        <DeleteProductModal
          isOpen={isDeleteOpen}
          product={productToDelete}
          isDeleting={isDeleting}
          onClose={() => {
            setIsDeleteOpen(false);
            setProductToDelete(null);
          }}
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  );
};
