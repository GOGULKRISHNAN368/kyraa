import { resolveImage } from '../services/resolveImage';
import { adminFetch, API_BASE_URL, STORE_URL } from '../services/adminApi';
import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  RefreshCw,
  Edit2,
  Trash2,
  Sparkles,
  ExternalLink,
  Monitor,
  Smartphone,
  CheckCircle2,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { AdminBanner } from '../types';
import { adminBannerService } from '../services/api';
import { BannerFormModal } from '../components/BannerFormModal';
import { DeleteBannerModal } from '../components/DeleteBannerModal';

const OCCASION_FIELDS = [
  ['celebrationSuits', 'Celebration Suits', 'celebration-suits'], ['bridesmaidCollective', 'The Bridesmaid Collective', 'bridesmaid-collective'],
  ['shadesOfCelebration', 'The Shades of Celebration', 'shades-of-celebration'], ['wedding', 'Wedding', 'wedding'], ['reception', 'Reception', 'reception'], ['sangeet', 'Sangeet', 'sangeet']
] as const;

export const BannersPage: React.FC = () => {
  const [banners, setBanners] = useState<AdminBanner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [occasionImages, setOccasionImages] = useState<Record<string, string>>({});
  const [occasionOptions, setOccasionOptions] = useState<Record<string, Array<{ url: string; label: string }>>>({});
  const [savingOccasions, setSavingOccasions] = useState(false);

  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [bannerToEdit, setBannerToEdit] = useState<AdminBanner | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [bannerToDelete, setBannerToDelete] = useState<AdminBanner | null>(null);

  const fetchBanners = async () => {
    setIsLoading(true);
    try {
      const data = await adminBannerService.getBanners();
      setBanners(data);
    } catch (err: any) {
      console.error('Failed to load banners:', err);
      showToast('Failed to load banners from backend API', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
    Promise.all([
      adminFetch(`${API_BASE_URL}/homepage-settings`, { headers: { Accept: 'application/json' } }),
      adminFetch(`${API_BASE_URL}/products?limit=200`, { headers: { Accept: 'application/json' } })
    ]).then(async ([settingsResponse, productsResponse]) => {
      if (!settingsResponse.ok || !productsResponse.ok) return;
      const [settingsJson, productsJson] = await Promise.all([settingsResponse.json(), productsResponse.json()]);
      setOccasionImages(settingsJson.data?.occasionImages || {});
      const optionsByOccasion: Record<string, Array<{ url: string; label: string }>> = {};
      OCCASION_FIELDS.forEach(([, , occasionId]) => { optionsByOccasion[occasionId] = []; });
      (productsJson.data || []).forEach((product: any) => {
        const assigned = Array.isArray(product.shopByOccasions) ? product.shopByOccasions : [];
        assigned.forEach((occasionId: string) => {
          if (!optionsByOccasion[occasionId]) return;
          (product.images || []).forEach((image: any, index: number) => {
            const url = typeof image === 'string' ? image : image?.url;
            if (url) optionsByOccasion[occasionId].push({ url, label: `${product.name || 'Product'}${index ? ` - image ${index + 1}` : ''}` });
          });
        });
      });
      setOccasionOptions(optionsByOccasion);
    }).catch((error) => console.error('Failed to load occasion images:', error));
  }, []);

  const saveOccasionImages = async () => {
    setSavingOccasions(true);
    try {
      const response = await adminFetch(`${API_BASE_URL}/homepage-settings`, {
        method: 'PUT', headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ occasionImages })
      });
      const json = await response.json();
      if (!response.ok || !json.success) throw new Error(json.error || 'Failed to save occasion images');
      showToast('Occasion images saved');
    } catch (error: any) { showToast(error.message || 'Failed to save occasion images', 'error'); }
    finally { setSavingOccasions(false); }
  };

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleOpenAdd = () => {
    setBannerToEdit(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (banner: AdminBanner) => {
    setBannerToEdit(banner);
    setIsFormOpen(true);
  };

  const handleOpenDelete = (banner: AdminBanner) => {
    setBannerToDelete(banner);
    setIsDeleteOpen(true);
  };

  const handleToggleStatus = async (banner: AdminBanner) => {
    try {
      const updated = await adminBannerService.toggleStatus(banner._id, !banner.isActive);
      setBanners((prev) =>
        prev.map((b) => (b._id === banner._id ? { ...b, isActive: updated.isActive } : b))
      );
      showToast(`Banner "${banner.name}" is now ${updated.isActive ? 'Active' : 'Inactive'}`);
    } catch (err: any) {
      showToast(err.message || 'Failed to toggle status', 'error');
    }
  };

  const filteredBanners = banners.filter((b) => {
    const matchesSearch =
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.subtitle || '').toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (statusFilter === 'active') return b.isActive === true;
    if (statusFilter === 'inactive') return b.isActive === false;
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
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Banner Management</h1>
            <span className="text-xs bg-gray-100 text-gray-600 font-semibold px-2.5 py-0.5 rounded-full border border-gray-200">
              {banners.length} Total
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Manage your homepage hero carousel banners, desktop panoramic art (2.95:1) & mobile portrait art (4:5).
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={fetchBanners}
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
            <span>+ ADD BANNER</span>
          </button>
        </div>
      </div>

      <section className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Shop By Occasion Images</h2>
          <p className="text-xs text-gray-500 mt-1">Choose an image from a dress assigned to that occasion, or use its assigned product image automatically.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {OCCASION_FIELDS.map(([key, label, occasionId]) => (
            <label key={key} className="block text-xs font-medium text-gray-700">
              {label}
              <select value={occasionImages[key] || ''} onChange={(event) => setOccasionImages((current) => ({ ...current, [key]: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm">
                <option value="">Use assigned product image</option>
                {occasionImages[key] && !(occasionOptions[occasionId] || []).some((option) => option.url === occasionImages[key]) && <option value={occasionImages[key]}>Previously saved image (not assigned)</option>}
                {(occasionOptions[occasionId] || []).map((option, index) => <option key={`${option.url}-${index}`} value={option.url}>{option.label}</option>)}
              </select>
              {!(occasionOptions[occasionId] || []).length && <span className="mt-1 block text-[11px] text-amber-700">Assign a dress to this occasion in Products first.</span>}
            </label>
          ))}
        </div>
        <button type="button" onClick={saveOccasionImages} disabled={savingOccasions} className="px-4 py-2 rounded-lg bg-[#6B1D2F] text-white text-sm font-semibold disabled:opacity-60">
          {savingOccasions ? 'Saving…' : 'Save occasion images'}
        </button>
      </section>

      {/* Filters Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search banner name, subtitle..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-hidden focus:ring-2 focus:ring-[#6B1D2F]/20 focus:border-[#6B1D2F] transition-all"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
              statusFilter === 'all'
                ? 'bg-gray-900 text-white shadow-2xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            All ({banners.length})
          </button>
          <button
            onClick={() => setStatusFilter('active')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
              statusFilter === 'active'
                ? 'bg-emerald-700 text-white shadow-2xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            Active ({banners.filter((b) => b.isActive).length})
          </button>
          <button
            onClick={() => setStatusFilter('inactive')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
              statusFilter === 'inactive'
                ? 'bg-gray-600 text-white shadow-2xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            Inactive ({banners.filter((b) => !b.isActive).length})
          </button>
        </div>
      </div>

      {/* Banners Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
        {isLoading ? (
          <div className="p-16 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-[#6B1D2F] animate-spin mx-auto" />
            <p className="text-xs text-gray-500 font-medium">Fetching hero banners from MongoDB Atlas...</p>
          </div>
        ) : filteredBanners.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <Sparkles className="w-10 h-10 text-gray-300 mx-auto" />
            <h3 className="text-sm font-semibold text-gray-800">No banners found</h3>
            <p className="text-xs text-gray-400 max-w-sm mx-auto">
              {searchQuery
                ? `No results match "${searchQuery}". Try another keyword.`
                : 'Get started by creating your first hero carousel banner.'}
            </p>
            {!searchQuery && (
              <button
                onClick={handleOpenAdd}
                className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 bg-[#6B1D2F] text-white text-xs font-semibold rounded-xl shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ ADD BANNER</span>
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile Cards View (< md) */}
            <div className="block md:hidden divide-y divide-gray-100">
              {filteredBanners.map((banner) => (
                <div key={banner._id} className="p-4 space-y-3 hover:bg-gray-50/70 transition-colors">
                  {/* Banner Image Preview */}
                  <div className="space-y-2">
                    <div className="relative w-full aspect-[2.95/1] rounded-xl overflow-hidden bg-gray-100 border border-gray-200/80 shadow-2xs">
                      <img
                        src={resolveImage(banner.desktopImage?.url)}
                        alt={banner.name}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-1.5 left-2 bg-black/70 text-white text-[9px] px-1.5 py-0.5 rounded-xs font-medium backdrop-blur-xs flex items-center gap-1">
                        <Monitor className="w-2.5 h-2.5" /> Desktop
                      </span>
                    </div>

                    {banner.mobileImage?.url && (
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <div className="w-8 aspect-[4/5] rounded-md overflow-hidden bg-gray-100 border border-gray-200 shrink-0">
                          <img
                            src={resolveImage(banner.mobileImage.url)}
                            alt="Mobile banner"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <span className="text-[11px] text-gray-500 flex items-center gap-1">
                          <Smartphone className="w-3 h-3 text-[#6B1D2F]" />
                          Mobile portrait art (4:5) configured
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Title & Details */}
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-gray-900 text-sm truncate">
                        {banner.name}
                      </h3>
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-gray-100 text-gray-700 font-bold font-mono text-[11px] shrink-0">
                        #{banner.displayOrder || 0}
                      </span>
                    </div>

                    {banner.subtitle && (
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{banner.subtitle}</p>
                    )}

                    {banner.link && (
                      <a
                        href={banner.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-[#8c6b3e] hover:underline mt-1 truncate"
                      >
                        <span>{banner.link}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    )}
                  </div>

                  {/* Status & Actions Footer */}
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(banner)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                        banner.isActive
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                          : 'bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          banner.isActive ? 'bg-emerald-500' : 'bg-gray-400'
                        }`}
                      />
                      <span>{banner.isActive ? 'Active' : 'Inactive'}</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(banner)}
                        className="flex items-center gap-1 px-3 py-1.5 text-gray-700 hover:text-[#6B1D2F] bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleOpenDelete(banner)}
                        className="flex items-center gap-1 px-3 py-1.5 text-rose-600 hover:bg-rose-50 bg-rose-50/50 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View (>= md) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/70 border-b border-gray-200 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Desktop Banner (2.95:1)</th>
                  <th className="py-3.5 px-4 text-center">Mobile (4:5)</th>
                  <th className="py-3.5 px-5">Banner Name & Details</th>
                  <th className="py-3.5 px-4">Link Destination</th>
                  <th className="py-3.5 px-4 text-center">Order</th>
                  <th className="py-3.5 px-4 text-center">Visibility</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {filteredBanners.map((banner) => (
                  <tr key={banner._id} className="hover:bg-gray-50/70 transition-colors group">
                    {/* Desktop Banner Preview in 2.95:1 Aspect */}
                    <td className="py-3 px-4">
                      <div className="w-40 aspect-[2.95/1] rounded-lg overflow-hidden bg-gray-100 shadow-2xs border border-gray-200/80 shrink-0 relative group-hover:scale-102 transition-transform">
                        <img
                          src={resolveImage(banner.desktopImage?.url)}
                          alt={banner.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </td>

                    {/* Mobile Banner Preview in 4:5 Aspect */}
                    <td className="py-3 px-4 text-center">
                      <div className="inline-block w-10 aspect-[4/5] rounded-md overflow-hidden bg-gray-100 shadow-2xs border border-gray-200/80">
                        <img
                          src={resolveImage(banner.mobileImage?.url || banner.desktopImage?.url)}
                          alt={banner.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </td>

                    {/* Name & Details */}
                    <td className="py-3 px-5">
                      <div className="font-semibold text-gray-900 group-hover:text-[#6B1D2F] transition-colors">
                        {banner.name}
                      </div>
                      {banner.subtitle && (
                        <div className="text-[11px] text-gray-500 line-clamp-1 max-w-xs mt-0.5">
                          {banner.subtitle}
                        </div>
                      )}
                      {banner.designersList && (
                        <div className="text-[10px] text-gray-400 font-mono line-clamp-1 max-w-xs mt-0.5">
                          {banner.designersList}
                        </div>
                      )}
                    </td>

                    {/* Link */}
                    <td className="py-3 px-4">
                      <a
                        href={`${STORE_URL}${banner.link || ''}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-gray-600 hover:text-[#6B1D2F] hover:underline"
                      >
                        <span className="truncate max-w-[150px]">{banner.link || '/'}</span>
                        <ExternalLink className="w-3 h-3 text-gray-400 shrink-0" />
                      </a>
                    </td>

                    {/* Display Order */}
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-gray-100 text-gray-700 font-bold font-mono text-xs">
                        {banner.displayOrder || 0}
                      </span>
                    </td>

                    {/* Visibility Status */}
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(banner)}
                        title={`Click to ${banner.isActive ? 'Deactivate' : 'Activate'}`}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                          banner.isActive
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            banner.isActive ? 'bg-emerald-500' : 'bg-gray-400'
                          }`}
                        />
                        <span>{banner.isActive ? 'Active' : 'Inactive'}</span>
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEdit(banner)}
                          className="p-1.5 text-gray-500 hover:text-[#6B1D2F] hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                          title="Edit Banner"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleOpenDelete(banner)}
                          className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete Banner"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </>
        )}
      </div>

      {/* Modals */}
      <BannerFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSuccess={() => {
          setIsFormOpen(false);
          fetchBanners();
          showToast(
            bannerToEdit
              ? 'Banner updated successfully!'
              : 'Banner created and saved locally successfully!'
          );
        }}
        bannerToEdit={bannerToEdit}
      />

      <DeleteBannerModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onSuccess={() => {
          setIsDeleteOpen(false);
          fetchBanners();
          showToast('Banner deleted successfully.');
        }}
        banner={bannerToDelete}
      />
    </div>
  );
};

