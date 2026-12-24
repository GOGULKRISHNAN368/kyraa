import { resolveImage } from '../services/resolveImage';
import React, { useState, useEffect } from 'react';
import {
  X,
  Upload,
  Info,
  CheckCircle,
  AlertCircle,
  Loader2,
  Monitor,
  Smartphone,
  Calendar,
  AlertTriangle,
  Link as LinkIcon
} from 'lucide-react';
import { AdminBanner } from '../types';
import { adminBannerService } from '../services/api';

interface BannerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  bannerToEdit?: AdminBanner | null;
}

interface ImageDimensionInfo {
  width: number;
  height: number;
  aspect: number;
}

export const BannerFormModal: React.FC<BannerFormModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  bannerToEdit
}) => {
  const isEditing = Boolean(bannerToEdit);

  // Form states
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [buttonText, setButtonText] = useState('SHOP NOW >');
  const [link, setLink] = useState('/collection/women/kurtas-sets');
  const [designersList, setDesignersList] = useState('');
  const [displayOrder, setDisplayOrder] = useState<number>(1);
  const [isActive, setIsActive] = useState<boolean>(true);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  // Desktop Image States
  const [desktopFile, setDesktopFile] = useState<File | null>(null);
  const [desktopPreviewUrl, setDesktopPreviewUrl] = useState<string>('');
  const [desktopDim, setDesktopDim] = useState<ImageDimensionInfo | null>(null);

  // Mobile Image States
  const [mobileFile, setMobileFile] = useState<File | null>(null);
  const [mobilePreviewUrl, setMobilePreviewUrl] = useState<string>('');
  const [mobileDim, setMobileDim] = useState<ImageDimensionInfo | null>(null);

  // Loading & Error states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Populate or reset on open/edit
  useEffect(() => {
    if (bannerToEdit) {
      setName(bannerToEdit.name || bannerToEdit.title || '');
      setTitle(bannerToEdit.title || '');
      setSubtitle(bannerToEdit.subtitle || '');
      setButtonText(bannerToEdit.buttonText || 'SHOP NOW >');
      setLink(bannerToEdit.link || '/collection/women/kurtas-sets');
      setDesignersList(bannerToEdit.designersList || '');
      setDisplayOrder(bannerToEdit.displayOrder || 1);
      setIsActive(bannerToEdit.isActive !== false);
      setStartDate(bannerToEdit.startDate ? bannerToEdit.startDate.split('T')[0] : '');
      setEndDate(bannerToEdit.endDate ? bannerToEdit.endDate.split('T')[0] : '');

      setDesktopPreviewUrl(bannerToEdit.desktopImage?.url || '');
      setMobilePreviewUrl(bannerToEdit.mobileImage?.url || bannerToEdit.desktopImage?.url || '');
      setDesktopFile(null);
      setMobileFile(null);
      setDesktopDim(null);
      setMobileDim(null);
    } else {
      setName('');
      setTitle('');
      setSubtitle('');
      setButtonText('SHOP NOW >');
      setLink('/collection/women/kurtas-sets');
      setDesignersList('');
      setDisplayOrder(1);
      setIsActive(true);
      setStartDate('');
      setEndDate('');
      setDesktopPreviewUrl('');
      setMobilePreviewUrl('');
      setDesktopFile(null);
      setMobileFile(null);
      setDesktopDim(null);
      setMobileDim(null);
    }
    setError(null);
  }, [bannerToEdit, isOpen]);

  // Helper to measure image dimensions
  const measureImage = (file: File): Promise<ImageDimensionInfo> => {
    return new Promise((resolve) => {
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        const width = img.naturalWidth;
        const height = img.naturalHeight;
        const aspect = parseFloat((width / height).toFixed(2));
        URL.revokeObjectURL(objectUrl);
        resolve({ width, height, aspect });
      };
      img.src = objectUrl;
    });
  };

  // Handle Desktop Image selection
  const handleDesktopFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        setError('Desktop banner must be a valid image (JPG, PNG, or WEBP).');
        return;
      }
      if (file.size > 15 * 1024 * 1024) {
        setError('Desktop image exceeds maximum limit of 15MB.');
        return;
      }

      setError(null);
      setDesktopFile(file);
      setDesktopPreviewUrl(URL.createObjectURL(file));

      const dim = await measureImage(file);
      setDesktopDim(dim);
    }
  };

  // Handle Mobile Image selection
  const handleMobileFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        setError('Mobile banner must be a valid image (JPG, PNG, or WEBP).');
        return;
      }
      if (file.size > 15 * 1024 * 1024) {
        setError('Mobile image exceeds maximum limit of 15MB.');
        return;
      }

      setError(null);
      setMobileFile(file);
      setMobilePreviewUrl(URL.createObjectURL(file));

      const dim = await measureImage(file);
      setMobileDim(dim);
    }
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Banner Name is required.');
      return;
    }

    if (!isEditing && !desktopFile) {
      setError('Please upload a Desktop Banner Image (Recommended: 1920x650 px, aspect 2.95:1).');
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('title', (title || name).trim());
      formData.append('subtitle', subtitle.trim());
      formData.append('buttonText', buttonText.trim());
      formData.append('link', link.trim());
      formData.append('designersList', designersList.trim());
      formData.append('displayOrder', String(displayOrder));
      formData.append('isActive', String(isActive));

      if (startDate) formData.append('startDate', startDate);
      if (endDate) formData.append('endDate', endDate);

      if (desktopFile) {
        formData.append('desktopImage', desktopFile);
      }
      if (mobileFile) {
        formData.append('mobileImage', mobileFile);
      }

      if (isEditing && bannerToEdit) {
        await adminBannerService.updateBanner(bannerToEdit._id, formData);
      } else {
        await adminBannerService.createBanner(formData);
      }

      setIsSubmitting(false);
      onSuccess();
      onClose();
    } catch (err: any) {
      setIsSubmitting(false);
      setError(err.message || 'Failed to save banner.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4">
      <div className="bg-white rounded-none sm:rounded-2xl shadow-2xl w-full max-w-5xl h-full sm:h-auto sm:max-h-[92vh] flex flex-col border-0 sm:border border-gray-100 overflow-hidden animate-in fade-in duration-200">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4.5 border-b border-gray-100 flex items-center justify-between bg-gray-50/70 shrink-0">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {isEditing ? `Edit Banner: ${bannerToEdit?.name}` : 'Add New Homepage Banner'}
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Upload desktop and mobile artwork to local backend storage and sync with MongoDB Atlas.
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3 text-rose-800 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* EXACT BANNER IMAGE REQUIREMENTS PANEL */}
          <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-5 text-xs text-amber-950 space-y-3">
            <div className="flex items-center gap-2 font-semibold text-amber-900">
              <Info className="w-4.5 h-4.5 text-amber-600 shrink-0" />
              <span className="text-sm">HOMEPAGE BANNER EXACT SPECIFICATIONS (FROM SOURCE CODE)</span>
            </div>
            
            <p className="text-xs text-amber-900/80 leading-relaxed">
              Extracted directly from the customer storefront <span className="font-mono font-semibold">HeroBanner.tsx</span> and <span className="font-mono font-semibold">style.css</span> (.wrapperContainer):
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              {/* Desktop Requirements */}
              <div className="bg-white/80 p-3.5 rounded-xl border border-amber-200/60 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-amber-950 text-xs pb-1 border-b border-amber-200/40">
                  <Monitor className="w-3.5 h-3.5 text-amber-700" />
                  <span>DESKTOP BANNER REQUIREMENTS</span>
                </div>
                <ul className="space-y-1 text-[11px] text-amber-900">
                  <li className="flex justify-between">
                    <span className="text-amber-800">Recommended Resolution:</span>
                    <span className="font-mono font-bold text-gray-900">1920 × 650 px</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-amber-800">Minimum Resolution:</span>
                    <span className="font-mono font-bold text-gray-900">1475 × 500 px</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-amber-800">Aspect Ratio:</span>
                    <span className="font-mono font-bold text-gray-900">2.95 : 1 (Panoramic)</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-amber-800">Container Corners:</span>
                    <span className="font-mono text-gray-900">rounded-3xl (24px radius)</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-amber-800">Rendered CSS:</span>
                    <span className="font-mono text-gray-700">aspect-[2.95/1] max-h-[500px]</span>
                  </li>
                </ul>
              </div>

              {/* Mobile Requirements */}
              <div className="bg-white/80 p-3.5 rounded-xl border border-amber-200/60 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-amber-950 text-xs pb-1 border-b border-amber-200/40">
                  <Smartphone className="w-3.5 h-3.5 text-amber-700" />
                  <span>MOBILE BANNER REQUIREMENTS</span>
                </div>
                <ul className="space-y-1 text-[11px] text-amber-900">
                  <li className="flex justify-between">
                    <span className="text-amber-800">Recommended Resolution:</span>
                    <span className="font-mono font-bold text-gray-900">1080 × 1350 px</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-amber-800">Minimum Resolution:</span>
                    <span className="font-mono font-bold text-gray-900">800 × 1000 px</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-amber-800">Aspect Ratio:</span>
                    <span className="font-mono font-bold text-gray-900">4 : 5 (Portrait)</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-amber-800">Container Corners:</span>
                    <span className="font-mono text-gray-900">rounded-2xl (16px radius)</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-amber-800">Rendered CSS:</span>
                    <span className="font-mono text-gray-700">aspect-[4/5] object-cover</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="text-[11px] text-amber-900/90 leading-relaxed pt-1">
              💡 <strong>Design Safety Notice:</strong> Since the banner has curved corners and slider arrow buttons on the left and right, keep text and logos at least <strong>50px inward</strong> from the edges on desktop so they remain clearly readable.
            </div>
          </div>

          {/* Form Fields Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Metadata & Links (6 cols) */}
            <div className="lg:col-span-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                  Banner Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Wedding Stories, Festive State of Mind, Summer Edit"
                  required
                  className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#6B1D2F]/20 focus:border-[#6B1D2F] transition-all"
                />
              </div>

              {/* Optional Heading & Subtitle */}
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                    Main Heading (Optional)
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Wedding Stories by Kyraastyle"
                    className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#6B1D2F]/20 focus:border-[#6B1D2F] transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                    Subtitle (Optional)
                  </label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="e.g. Breathtaking bridal couture and grooms wear"
                    className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#6B1D2F]/20 focus:border-[#6B1D2F] transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                  Destination URL / Link
                </label>
                <div className="relative">
                  <LinkIcon className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    placeholder="/collection/women/kurtas-sets"
                    className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#6B1D2F]/20 focus:border-[#6B1D2F] transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                    Button Text
                  </label>
                  <input
                    type="text"
                    value={buttonText}
                    onChange={(e) => setButtonText(e.target.value)}
                    placeholder="SHOP NOW >"
                    className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#6B1D2F]/20 focus:border-[#6B1D2F] transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="99"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(parseInt(e.target.value) || 1)}
                    className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#6B1D2F]/20 focus:border-[#6B1D2F] transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                  Featured Designers List (Optional)
                </label>
                <input
                  type="text"
                  value={designersList}
                  onChange={(e) => setDesignersList(e.target.value)}
                  placeholder="PAULMI & HARSH | TARUN TAHILIANI | RIDHI MEHRA"
                  className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#6B1D2F]/20 focus:border-[#6B1D2F] transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                    Visibility Status
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsActive(!isActive)}
                    className={`w-full py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-between transition-colors ${
                      isActive
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-gray-100 border-gray-300 text-gray-500'
                    }`}
                  >
                    <span>{isActive ? 'Active (Live)' : 'Inactive (Hidden)'}</span>
                    <span
                      className={`w-3 h-3 rounded-full ${
                        isActive ? 'bg-emerald-500' : 'bg-gray-400'
                      }`}
                    />
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                    Start Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Separate Uploads & Dimension Previews (6 cols) */}
            <div className="lg:col-span-6 space-y-5">
              {/* Desktop Image Upload & Preview */}
              <div className="bg-gray-50/70 p-4 rounded-2xl border border-gray-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                    <Monitor className="w-3.5 h-3.5 text-[#6B1D2F]" />
                    <span>Desktop Banner (1920×650 px, Aspect 2.95:1)</span>
                  </span>
                  {!isEditing && <span className="text-[11px] text-rose-500 font-semibold">*Required</span>}
                </div>

                <div className="relative border-2 border-dashed border-gray-300 hover:border-[#6B1D2F] rounded-xl p-3 text-center cursor-pointer bg-white transition-colors">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/jpg"
                    onChange={handleDesktopFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="flex items-center justify-center gap-2 pointer-events-none text-xs text-gray-600">
                    <Upload className="w-4 h-4 text-gray-400" />
                    <span>{desktopFile ? desktopFile.name : 'Choose desktop banner file'}</span>
                  </div>
                </div>

                {/* Desktop 2.95:1 Panoramic Preview */}
                <div className="w-full aspect-[2.95/1] rounded-xl overflow-hidden bg-gray-200 border border-gray-300 relative flex items-center justify-center shadow-xs">
                  {desktopPreviewUrl ? (
                    <img
                      src={resolveImage(desktopPreviewUrl)}
                      alt="Desktop Banner Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-gray-400 text-xs flex flex-col items-center gap-1">
                      <Monitor className="w-6 h-6" />
                      <span>Desktop 2.95:1 Panoramic Preview</span>
                    </div>
                  )}
                </div>

                {/* Dimension Info and Warning */}
                {desktopDim && (
                  <div className="flex items-center justify-between text-[11px] px-1">
                    <span className="text-gray-600 font-medium font-mono">
                      Natural Size: {desktopDim.width} × {desktopDim.height} px
                    </span>
                    {Math.abs(desktopDim.aspect - 2.95) <= 0.2 ? (
                      <span className="text-emerald-700 font-semibold flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" /> Perfect Ratio ({desktopDim.aspect}:1)
                      </span>
                    ) : (
                      <span className="text-amber-700 font-medium flex items-center gap-1" title="May crop slightly">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> Ratio: {desktopDim.aspect}:1 (Target: 2.95:1)
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Mobile Image Upload & Preview */}
              <div className="bg-gray-50/70 p-4 rounded-2xl border border-gray-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-[#6B1D2F]" />
                    <span>Mobile Banner (1080×1350 px, Aspect 4:5)</span>
                  </span>
                  <span className="text-[11px] text-gray-400">Optional (Falls back to desktop)</span>
                </div>

                <div className="relative border-2 border-dashed border-gray-300 hover:border-[#6B1D2F] rounded-xl p-3 text-center cursor-pointer bg-white transition-colors">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/jpg"
                    onChange={handleMobileFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="flex items-center justify-center gap-2 pointer-events-none text-xs text-gray-600">
                    <Upload className="w-4 h-4 text-gray-400" />
                    <span>{mobileFile ? mobileFile.name : 'Choose mobile portrait banner file'}</span>
                  </div>
                </div>

                {/* Mobile 4:5 Portrait Preview */}
                <div className="flex items-center justify-center">
                  <div className="w-36 aspect-[4/5] rounded-xl overflow-hidden bg-gray-200 border border-gray-300 relative flex items-center justify-center shadow-xs">
                    {mobilePreviewUrl ? (
                      <img
                        src={resolveImage(mobilePreviewUrl)}
                        alt="Mobile Banner Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-gray-400 text-xs flex flex-col items-center gap-1 p-2 text-center">
                        <Smartphone className="w-5 h-5" />
                        <span className="text-[10px]">Mobile 4:5 Portrait Preview</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Mobile Dimension Info */}
                {mobileDim && (
                  <div className="flex items-center justify-between text-[11px] px-1">
                    <span className="text-gray-600 font-medium font-mono">
                      Natural Size: {mobileDim.width} × {mobileDim.height} px
                    </span>
                    {Math.abs(mobileDim.aspect - 0.8) <= 0.1 ? (
                      <span className="text-emerald-700 font-semibold flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" /> Perfect Ratio (4:5)
                      </span>
                    ) : (
                      <span className="text-amber-700 font-medium flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> Ratio: {mobileDim.aspect}:1 (Target: 0.80)
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 text-xs font-semibold text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 text-xs font-semibold text-white bg-[#6B1D2F] hover:bg-[#521624] rounded-xl shadow-xs hover:shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Uploading & Saving...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>{isEditing ? 'Save Changes' : 'Save Banner'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
