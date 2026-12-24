import { resolveImage } from '../services/resolveImage';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  ShoppingBag,
  ClipboardList,
  Database,
  Cloud,
  Plus,
  ArrowRight,
  Sparkles,
  ExternalLink,
  CheckCircle2
} from 'lucide-react';
import { adminCategoryService, adminProductService } from '../services/api';
import { AdminCategory } from '../types';
import { adminFetch, API_BASE_URL, STORE_URL } from '../services/adminApi';

export const DashboardPage: React.FC = () => {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({ categories: 0, activeCategories: 0, products: 0, activeProducts: 0, users: 0, orders: 0, paidOrderTotal: 0 });

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      const [categoriesResult, statsResult, productsResult] = await Promise.allSettled([
        adminCategoryService.getCategories(),
        adminFetch(`${API_BASE_URL}/admin/stats`).then(async (response) => {
          const json = await response.json();
          if (!response.ok) throw new Error(json.error || `Could not load dashboard stats (${response.status})`);
          return json.data;
        }),
        adminProductService.getProducts({ limit: 1 })
      ]);
      if (!active) return;

      const nextCategories = categoriesResult.status === 'fulfilled' ? categoriesResult.value : [];
      if (categoriesResult.status === 'rejected') console.error('[Admin dashboard] Categories could not be loaded:', categoriesResult.reason);
      setCategories(nextCategories);

      if (statsResult.status === 'fulfilled') {
        setStats(statsResult.value);
      } else {
        console.error('[Admin dashboard] Summary stats could not be loaded:', statsResult.reason);
        const productStats = productsResult.status === 'fulfilled' ? productsResult.value.stats : undefined;
        setStats((current) => ({
          ...current,
          categories: nextCategories.length,
          activeCategories: nextCategories.filter((category) => category.isActive).length,
          products: Number(productStats?.totalProducts) || 0,
          activeProducts: Number(productStats?.active) || 0
        }));
      }
      if (productsResult.status === 'rejected') console.error('[Admin dashboard] Product counts could not be loaded:', productsResult.reason);
      setIsLoading(false);
    };
    void loadDashboard();
    return () => { active = false; };
  }, []);

  const activeCategoriesCount = stats.activeCategories || categories.filter((c) => c.isActive).length;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl sm:rounded-3xl p-5 sm:p-8 text-white relative overflow-hidden shadow-lg">
        <div className="relative z-10 max-w-xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#c5a880] text-xs font-semibold backdrop-blur-xs border border-white/10">
            <Sparkles className="w-3.5 h-3.5" />
            <span>KYRAA ATELIER ARCHITECTURE</span>
          </div>
          <h1 className="text-3xl font-serif font-medium tracking-wide leading-tight">
            Category & Cloud Asset Management
          </h1>
          <p className="text-xs text-gray-300 leading-relaxed">
            Manage your high-fashion categories, upload imagery to local backend storage, and sync live changes to MongoDB Atlas and your customer storefront.
          </p>
          <div className="pt-2 flex items-center gap-3">
            <Link
              to="/categories"
              className="inline-flex items-center gap-2 px-4 py-2 bg-white text-gray-900 hover:bg-gray-100 text-xs font-semibold rounded-xl transition-colors shadow-xs"
            >
              <span>Manage Categories</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <a
              href={STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-xl border border-white/20 transition-colors"
            >
              <span>View Customer Store</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Decorative background glow */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-[#6B1D2F]/40 to-transparent pointer-events-none" />
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Categories */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-medium uppercase tracking-wider">Total Categories</span>
            <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-gray-700">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {isLoading ? '...' : categories.length}
          </div>
          <div className="text-[11px] text-gray-400">
            {activeCategoriesCount} Active on storefront
          </div>
        </div>

        {/* Active Categories */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-medium uppercase tracking-wider">Live Visible</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-emerald-800">
            {isLoading ? '...' : activeCategoriesCount}
          </div>
          <div className="text-[11px] text-emerald-600 font-medium">
            Current active categories
          </div>
        </div>

        {/* Total Products In Categories */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-medium uppercase tracking-wider">Catalog Garments</span>
            <div className="w-8 h-8 rounded-lg bg-[#6B1D2F]/10 flex items-center justify-center text-[#6B1D2F]">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {isLoading ? '...' : stats.products}
          </div>
          <div className="text-[11px] text-gray-400">
            {stats.activeProducts} active products
          </div>
        </div>

        {/* Cloud Status */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-medium uppercase tracking-wider">Customer Orders</span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 flex items-center justify-center text-sky-700">
              <ClipboardList className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-sky-900">
            {isLoading ? '...' : stats.orders}
          </div>
          <div className="text-[11px] text-sky-700 font-medium">
            Paid total ₹{Number(stats.paidOrderTotal).toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Active Category Overview Grid */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-gray-900">Live Storefront Categories</h3>
            <p className="text-xs text-gray-500">
              Categories as currently displayed in the "Shop By Category" arched dome section.
            </p>
          </div>
          <Link
            to="/categories"
            className="text-xs font-semibold text-[#6B1D2F] hover:underline inline-flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          {categories
            .filter((c) => c.isActive)
            .map((cat) => (
              <div
                key={cat._id}
                className="flex w-[110px] max-w-full flex-col items-center p-3 rounded-xl bg-gray-50/70 border border-gray-200/60 hover:border-[#6B1D2F]/40 transition-all text-center group"
              >
                <div className="w-16 aspect-[1/1.38] rounded-t-full rounded-b-xs overflow-hidden bg-white shadow-2xs border border-gray-200 mb-2 group-hover:scale-105 transition-transform">
                  <img
                    src={resolveImage(cat.image?.url || cat.heroImage)}
                    alt={cat.name || cat.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-xs font-semibold text-gray-800 truncate w-full group-hover:text-[#6B1D2F] transition-colors">
                  {cat.name || cat.title}
                </span>
                <span className="text-[10px] text-gray-400 mt-0.5">
                  Order #{cat.displayOrder || 0}
                </span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

