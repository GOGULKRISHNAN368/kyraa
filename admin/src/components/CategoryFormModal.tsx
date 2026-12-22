import { resolveImage } from '../services/resolveImage';
import React, { useState, useEffect } from 'react';
import {
  X,
  Upload,
  Info,
  CheckCircle,
  AlertCircle,
  Loader2,
  Image as ImageIcon
} from 'lucide-react';
import { AdminCategory } from '../types';
import { adminCategoryService } from '../services/api';

interface CategoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  categoryToEdit?: AdminCategory | null;
}

export const CategoryFormModal: React.FC<CategoryFormModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  categoryToEdit
}) => {
  const isEditing = Boolean(categoryToEdit);

  // Form states
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [displayOrder, setDisplayOrder] = useState<number>(1);
  const [isActive, setIsActive] = useState<boolean>(true);

  // Image states
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);

  // Status & loading
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Helper to generate slug
  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]+/g, '')
      .replace(/--+/g, '-')
      .replace(/^-+/, '')
      .replace(/-+$/, '');
  };

  // Reset or populate on open/edit
  useEffect(() => {
    if (categoryToEdit) {
      setName(categoryToEdit.name || categoryToEdit.title || '');
      setSlug(categoryToEdit.slug || '');
      setDescription(categoryToEdit.description || '');
      setDisplayOrder(categoryToEdit.displayOrder || 1);
      setIsActive(categoryToEdit.isActive !== false);
      setPreviewUrl(categoryToEdit.image?.url || categoryToEdit.heroImage || '');
      setSelectedFile(null);
      setIsSlugManuallyEdited(true);
    } else {
      setName('');
      setSlug('');
      setDescription('');
      setDisplayOrder(1);
      setIsActive(true);
      setPreviewUrl('');
      setSelectedFile(null);
      setIsSlugManuallyEdited(false);
    }
    setError(null);
  }, [categoryToEdit, isOpen]);

  // Auto-generate slug when name changes (unless manually edited)
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    setName(newName);
    if (!isSlugManuallyEdited) {
      setSlug(generateSlug(newName));
    }
  };

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsSlugManuallyEdited(true);
    setSlug(generateSlug(e.target.value));
  };

  // File selection & preview
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        setError('Please select a valid image file (JPG, PNG, or WEBP).');
        return;
      }
      // Validate size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        setError('Image file size must be less than 10MB.');
        return;
      }

      setError(null);
      setSelectedFile(file);
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
    }
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Category Name is required.');
      return;
    }

    if (!slug.trim()) {
      setError('Category Slug is required.');
      return;
    }

    if (!isEditing && !selectedFile) {
      setError('Please select a category image to upload.');
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('slug', slug.trim());
      formData.append('description', description.trim());
      formData.append('displayOrder', String(displayOrder));
      formData.append('isActive', String(isActive));

      if (selectedFile) {
        formData.append('image', selectedFile);
      }

      if (isEditing && categoryToEdit) {
        await adminCategoryService.updateCategory(categoryToEdit._id, formData);
      } else {
        await adminCategoryService.createCategory(formData);
      }

      setIsSubmitting(false);
      onSuccess();
      onClose();
    } catch (err: any) {
      setIsSubmitting(false);
      setError(err.message || 'An error occurred while saving the category.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4">
      <div className="bg-white rounded-none sm:rounded-2xl shadow-2xl w-full max-w-4xl h-full sm:h-auto sm:max-h-[92vh] flex flex-col border-0 sm:border border-gray-100 overflow-hidden animate-in fade-in duration-200">
        {/* Modal Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4.5 border-b border-gray-100 flex items-center justify-between bg-gray-50/70 shrink-0">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {isEditing ? `Edit Category: ${categoryToEdit?.name || categoryToEdit?.title}` : 'Add New Category'}
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Upload category imagery to local backend storage and sync with MongoDB Atlas.
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3 text-rose-800 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Form Inputs (7 cols) */}
            <div className="lg:col-span-7 space-y-4.5">
              {/* Category Name */}
              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                  Category Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={handleNameChange}
                  placeholder="e.g. Kurtas Sets, Lehengas, Sarees"
                  required
                  className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#6B1D2F]/20 focus:border-[#6B1D2F] transition-all"
                />
              </div>

              {/* Category Slug */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-gray-800">
                    Category Slug <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-[11px] text-gray-400">
                    Auto-generated from name
                  </span>
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-gray-400 select-none">
                    /collection/women/
                  </span>
                  <input
                    type="text"
                    value={slug}
                    onChange={handleSlugChange}
                    placeholder="kurtas-sets"
                    required
                    className="w-full pl-36 pr-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-sm font-mono text-gray-800 focus:outline-hidden focus:ring-2 focus:ring-[#6B1D2F]/20 focus:border-[#6B1D2F] transition-all"
                  />
                </div>
              </div>

              {/* Display Order & Status Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                    Display Order (Position)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="99"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(parseInt(e.target.value) || 1)}
                    className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#6B1D2F]/20 focus:border-[#6B1D2F] transition-all"
                  />
                  <p className="text-[11px] text-gray-400 mt-1">Lower numbers appear first</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                    Visibility Status
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsActive(!isActive)}
                    className={`w-full py-2.5 px-3.5 rounded-xl border text-sm font-medium flex items-center justify-between transition-colors ${
                      isActive
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-gray-100 border-gray-300 text-gray-500'
                    }`}
                  >
                    <span>{isActive ? 'Active (Live on Website)' : 'Inactive (Hidden)'}</span>
                    <span
                      className={`w-3.5 h-3.5 rounded-full ${
                        isActive ? 'bg-emerald-500' : 'bg-gray-400'
                      }`}
                    />
                  </button>
                  <p className="text-[11px] text-gray-400 mt-1">Controls public customer visibility</p>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                  Category Description (Optional)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Short description displayed on the category listing page header..."
                  className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#6B1D2F]/20 focus:border-[#6B1D2F] transition-all resize-none"
                />
              </div>

              {/* File Upload Selector */}
              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                  Upload Category Image {!isEditing && <span className="text-rose-500">*</span>}
                </label>
                <div className="relative border-2 border-dashed border-gray-300 hover:border-[#6B1D2F] rounded-xl p-4 transition-colors bg-gray-50/50 text-center cursor-pointer group">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/jpg"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center justify-center pointer-events-none">
                    <Upload className="w-6 h-6 text-gray-400 group-hover:text-[#6B1D2F] transition-colors mb-1.5" />
                    <span className="text-xs font-medium text-gray-700">
                      {selectedFile ? selectedFile.name : 'Click to select or drag and drop image'}
                    </span>
                    <span className="text-[11px] text-gray-400 mt-0.5">
                      JPG, PNG, or WEBP up to 10MB
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Exact Image Requirements & Live Preview (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              {/* Requirement 5: EXACT CATEGORY IMAGE REQUIREMENTS PANEL */}
              <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 text-xs text-amber-950 space-y-2.5">
                <div className="flex items-center gap-2 font-semibold text-amber-900">
                  <Info className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>CATEGORY IMAGE REQUIREMENTS</span>
                </div>
                
                <p className="text-[11px] text-amber-900/80 leading-relaxed">
                  Extracted directly from the customer website's <span className="font-mono font-semibold">ShopByCategory</span> component:
                </p>

                <ul className="space-y-1 text-[11px] font-medium text-amber-900 divide-y divide-amber-200/40">
                  <li className="pt-1 flex justify-between">
                    <span className="text-amber-800">Recommended Width:</span>
                    <span className="font-mono font-bold text-gray-900">400 px</span>
                  </li>
                  <li className="pt-1 flex justify-between">
                    <span className="text-amber-800">Recommended Height:</span>
                    <span className="font-mono font-bold text-gray-900">552 px</span>
                  </li>
                  <li className="pt-1 flex justify-between">
                    <span className="text-amber-800">Aspect Ratio:</span>
                    <span className="font-mono font-bold text-gray-900">1 : 1.38 (Desktop)</span>
                  </li>
                  <li className="pt-1 flex justify-between">
                    <span className="text-amber-800">Mobile Aspect:</span>
                    <span className="font-mono font-bold text-gray-900">1 : 1.30 (Mobile 4-Col)</span>
                  </li>
                  <li className="pt-1 flex justify-between">
                    <span className="text-amber-800">Display Shape:</span>
                    <span className="font-semibold text-[#6B1D2F]">Arched Dome Top</span>
                  </li>
                  <li className="pt-1 flex justify-between">
                    <span className="text-amber-800">CSS Border Radius:</span>
                    <span className="font-mono font-bold text-gray-900">rounded-t-full rounded-b-xs</span>
                  </li>
                  <li className="pt-1 flex justify-between">
                    <span className="text-amber-800">CSS Object-Fit:</span>
                    <span className="font-mono font-bold text-gray-900">object-cover</span>
                  </li>
                </ul>

                <div className="pt-2 border-t border-amber-200/60 text-[10px] text-amber-800 leading-normal">
                  💡 <strong>Rendering Behavior:</strong> Desktop displays an 8-card centered grid (~144px wide). Mobile uses a 4-column grid (~85px wide). The arched dome cuts the top in a smooth semi-circle without stretching.
                </div>
              </div>

              {/* Exact Live Arched Dome Preview Box */}
              <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Live Customer Preview
                </span>

                {/* Arched dome frame exactly matching customer site */}
                <div className="w-32 aspect-[1/1.38] rounded-t-full rounded-b-xs overflow-hidden bg-white shadow-md border border-gray-200 relative group flex items-center justify-center">
                  {previewUrl ? (
                    <img
                      src={resolveImage(previewUrl)}
                      alt="Category Preview"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center p-3 text-gray-300">
                      <ImageIcon className="w-8 h-8 mb-1" />
                      <span className="text-[10px]">No image</span>
                    </div>
                  )}
                  {/* Subtle decorative guide line showing the dome */}
                  <div className="absolute inset-0 rounded-t-full pointer-events-none border border-black/5" />
                </div>

                <span className="mt-2 text-xs font-semibold text-gray-800 max-w-[150px] truncate">
                  {name || 'Category Name'}
                </span>
                <span className="text-[10px] text-gray-400 mt-0.5">
                  Exact 1:1.38 Arched Dome Frame
                </span>
              </div>
            </div>
          </div>

          {/* Modal Footer / Buttons */}
          <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 text-xs font-semibold text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 text-xs font-semibold text-white bg-[#6B1D2F] hover:bg-[#521624] rounded-xl shadow-xs hover:shadow-md transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>{isEditing ? 'Updating...' : 'Uploading & Saving to Cloud...'}</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>{isEditing ? 'Save Changes' : 'Save Category'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

