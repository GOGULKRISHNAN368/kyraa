import { resolveImage } from '../services/resolveImage';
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
import PRODUCT_BADGES from '../../../shared/productBadges.json';

const productBadge = (item: AdminProduct) => {
  const raw = String(item.badge ?? item.tag ?? '').trim();
  if (!raw || raw.toLowerCase() === 'none') return '';
  return PRODUCT_BADGES.find((option) => option.toLowerCase() === raw.toLowerCase()) || '';
};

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
  const [missingImageIds, setMissingImageIds] = useState<Set<string>>(() => new Set());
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
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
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
            Manage your catalog dresses, local image galleries, specifications and homepage placements.
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-2.5 rounded-xl border border-gray-200 text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors shrink-0"
            title="Refresh Catalog"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => {
              setSelectedProduct(null);
              setIsFormOpen(true);
            }}
            className="flex-1 sm:flex-initial px-4 sm:px-5 py-2.5 bg-[#6B1D2F] hover:bg-[#521422] text-white rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-98"
          >
            <Plus className="w-4 h-4" />
            <span>+ ADD DRESS</span>
          </button>
        </div>
      </div>

      {/* ================= 2. STATS OVERVIEW CARDS ================= */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
          {/* Search Box */}
          <div className="sm:col-span-2 lg:col-span-5 relative">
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
          <div className="sm:col-span-1 lg:col-span-3">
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
          <div className="sm:col-span-1 lg:col-span-2">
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
          <div className="sm:col-span-2 lg:col-span-2">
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
        {/* Mobile View: Responsive Card List (< md) */}
        <div className="block md:hidden">
          {isLoading ? (
            <div className="py-16 text-center text-gray-400">
              <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#6B1D2F] mb-2" />
              <span className="text-xs">Loading dresses catalog...</span>
            </div>
          ) : products.length === 0 ? (
            <div className="py-16 px-4 text-center text-gray-500">
              <ShoppingBag className="w-10 h-10 mx-auto text-gray-300 mb-2" />
              <p className="font-semibold text-gray-700 text-sm">No dresses match your filters</p>
              <p className="text-xs text-gray-400 mt-1">Try resetting the category or search keywords.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {products.map((item) => {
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
                const imageKey = item._id || item.productId;
                const missingImage = !thumbnail || resolveImage(thumbnail).endsWith('/no-image.svg') || missingImageIds.has(imageKey);

                const hasClothImage = Boolean(item.clothImage || item.hoverImage || (item.images && item.images.length > 1));

                return (
                  <div key={item._id || item.productId} className="p-4 space-y-3 hover:bg-amber-50/20 transition-colors">
                    <div className="flex gap-3.5">
                      {/* Image Thumbnail (Portrait 3:4) */}
                      <div className="relative w-20 h-28 rounded-xl overflow-hidden bg-gray-100 border border-gray-200 shrink-0 shadow-2xs">
                        {thumbnail ? (
                          <img
                            src={resolveImage(thumbnail)}
                            onError={(event) => { setMissingImageIds((current) => new Set(current).add(imageKey)); event.currentTarget.src = resolveImage(''); }}
                            alt={item.name}
                            className="w-full h-full object-cover object-top"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400">
                            No image
                          </div>
                        )}
                        {missingImage && <span className="absolute left-1 top-1 rounded bg-red-600 px-1.5 py-0.5 text-[8px] font-bold text-white">Missing image</span>}
                        {item.images && item.images.length > 1 && (
                          <span className="absolute bottom-1 right-1 bg-black/75 text-white text-[9px] font-mono px-1 rounded-xs">
                            +{item.images.length}
                          </span>
                        )}
                        {hasClothImage && (
                          <span className="absolute top-1 left-1 bg-amber-700/90 text-white text-[8px] font-bold px-1 py-0.5 rounded-xs" title="Has Cloth Hover Image">
                            Cloth
                          </span>
                        )}
                      </div>

                      {/* Product Info */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold text-[#8c6b3e] uppercase tracking-wider truncate">
                              {item.brand || item.designer || 'KYRAA ATELIER'}
                            </span>
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-gray-100 text-gray-700 border border-gray-200 shrink-0">
                              {item.categoryTitle || item.category}
                            </span>
                          </div>
                          <h3 className="font-semibold text-gray-950 text-sm line-clamp-2 mt-0.5 leading-snug">
                            {item.name}
                          </h3>
                          {productBadge(item) && <span className="self-start mt-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide bg-rose-50 text-rose-700 border border-rose-100">{productBadge(item)}</span>}
                          <div className="text-[10px] text-gray-400 font-mono mt-1 flex items-center gap-1.5 flex-wrap">
                            <span>SKU: {item.sku || item.productId}</span>
                            <span>•</span>
                            <span>{item.availability || 'Ready to Ship'}</span>
                          </div>
                        </div>

                        {/* Price */}
                        <div className="mt-2 flex items-baseline gap-2">
                          <span className="font-bold text-gray-950 text-base font-sans">
                            ₹{price.toLocaleString('en-IN')}
                          </span>
                          {discountPct > 0 && (
                            <>
                              <span className="text-xs text-gray-400 line-through">
                                ₹{origPrice.toLocaleString('en-IN')}
                              </span>
                              <span className="text-[11px] text-emerald-700 font-semibold">
                                ({discountPct}% off)
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Collection Tags & Status Toggle */}
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100 text-xs">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {item.collections?.isBestSeller && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                            ★ Best Seller
                          </span>
                        )}
                        {item.collections?.isNewArrival && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-100 text-sky-800 border border-sky-200">
                            ✦ New
                          </span>
                        )}
                        {item.collections?.isFeatured && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                            ◆ Featured
                          </span>
                        )}
                      </div>

                      {/* Status Toggle */}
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
                    </div>

                    {/* Action Buttons Toolbar */}
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <a
                        href={`https://kyraastyle.vercel.app/product/${item.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-gray-200 text-gray-700 bg-gray-50 hover:bg-gray-100 text-xs font-medium transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-gray-500" />
                        <span>View</span>
                      </a>

                      <button
                        onClick={() => {
                          setSelectedProduct(item);
                          setIsFormOpen(true);
                        }}
                        className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-[#6B1D2F]/20 bg-[#6B1D2F]/5 text-[#6B1D2F] hover:bg-[#6B1D2F]/10 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>

                      <button
                        onClick={() => {
                          setProductToDelete(item);
                          setIsDeleteOpen(true);
                        }}
                        className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-rose-200 bg-rose-50/50 text-rose-700 hover:bg-rose-100 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Desktop View: Full 10-Column Data Table */}
        <div className="hidden md:block overflow-x-auto">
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
                  const imageKey = item._id || item.productId;
                  const missingImage = !thumbnail || resolveImage(thumbnail).endsWith('/no-image.svg') || missingImageIds.has(imageKey);

                  return (
                    <tr key={item._id || item.productId} className="hover:bg-amber-50/20 transition-colors">
                      {/* Image Thumbnail */}
                      <td className="py-3 px-4">
                        <div className="relative w-12 h-16 rounded-lg overflow-hidden bg-gray-100 border border-gray-200 shrink-0">
                          {thumbnail ? (
                            <img
                              src={resolveImage(thumbnail)}
                              onError={(event) => { setMissingImageIds((current) => new Set(current).add(imageKey)); event.currentTarget.src = resolveImage(''); }}
                              alt={item.name}
                              className="w-full h-full object-cover object-top"
                              loading="lazy"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400">
                              No image
                            </div>
                          )}
                          {missingImage && <span className="absolute left-1 top-1 rounded bg-red-600 px-1 py-0.5 text-[7px] font-bold text-white">Missing image</span>}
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
                        {productBadge(item) && <span className="inline-block mt-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide bg-rose-50 text-rose-700 border border-rose-100">{productBadge(item)}</span>}
                        <div className="text-[11px] text-gray-400 font-mono flex items-center gap-1.5 mt-0.5">
                          <span>SKU: {item.sku || item.productId}</span>
                          <span>•</span>
                          <span className="text-gray-400">{item.availability || 'Ready to Ship'}</span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px]">
                          <span className="text-gray-500">Stock: {Number(item.stock || 0)}</span>
                          {Number(item.stock || 0) === 0 ? <span className="rounded bg-red-50 px-1.5 py-0.5 font-semibold text-red-700">Out of stock</span> : item.sizeStock?.some((entry) => Number(entry.stock) <= 3) && <span className="rounded bg-amber-50 px-1.5 py-0.5 font-semibold text-amber-700">Low stock</span>}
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
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${item.status === 'active'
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
          <div className="p-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500 bg-[#FAF8F5]">
            <span>
              Showing Page <strong className="text-gray-900">{currentPage}</strong> of{' '}
              <strong className="text-gray-900">{totalPages}</strong> ({totalCount} items)
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-30 cursor-pointer flex items-center gap-1 font-medium text-xs shadow-2xs"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-30 cursor-pointer flex items-center gap-1 font-medium text-xs shadow-2xs"
              >
                <span>Next</span>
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

