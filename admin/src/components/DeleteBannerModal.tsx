import { resolveImage } from '../services/resolveImage';
import React, { useState } from 'react';
import { AlertTriangle, Trash2, X, Loader2 } from 'lucide-react';
import { AdminBanner } from '../types';
import { adminBannerService } from '../services/api';

interface DeleteBannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  banner: AdminBanner | null;
}

export const DeleteBannerModal: React.FC<DeleteBannerModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  banner
}) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || !banner) return null;

  const handleDelete = async () => {
    setIsDeleting(true);
    setError(null);

    try {
      await adminBannerService.deleteBanner(banner._id);
      setIsDeleting(false);
      onSuccess();
      onClose();
    } catch (err: any) {
      setIsDeleting(false);
      setError(err.message || 'Failed to delete banner');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-gray-100 overflow-hidden animate-in fade-in duration-200">
        <div className="p-6 pb-0 flex items-start justify-between">
          <div className="w-11 h-11 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <button
            onClick={onClose}
            disabled={isDeleting}
            className="p-1 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-3">
          <h3 className="text-base font-semibold text-gray-900">
            Delete Banner "{banner.name}"?
          </h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            This will permanently remove the hero banner from MongoDB Atlas and delete its desktop and mobile image files from local backend storage.
          </p>

          {/* Banner Thumbnail Preview */}
          <div className="w-full aspect-[2.95/1] rounded-xl overflow-hidden bg-gray-100 border border-gray-200 shadow-2xs mt-2">
            <img
              src={resolveImage(banner.desktopImage?.url)}
              alt={banner.name}
              className="w-full h-full object-cover"
            />
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs">
              {error}
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2 text-xs font-semibold text-gray-600 hover:text-gray-800 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
            <span>Delete Banner</span>
          </button>
        </div>
      </div>
    </div>
  );
};

