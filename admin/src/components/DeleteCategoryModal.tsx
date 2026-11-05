import React, { useState } from 'react';
import { AlertTriangle, Trash2, X, EyeOff, Loader2 } from 'lucide-react';
import { AdminCategory } from '../types';
import { adminCategoryService } from '../services/api';

interface DeleteCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  category: AdminCategory | null;
}

export const DeleteCategoryModal: React.FC<DeleteCategoryModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  category
}) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasProductsWarning, setHasProductsWarning] = useState(false);
  const [productCount, setProductCount] = useState(0);

  if (!isOpen || !category) return null;

  const productCountDisplay = category.itemCount || 0;

  const handleDelete = async (force = false) => {
    setIsDeleting(true);
    setError(null);

    try {
      await adminCategoryService.deleteCategory(category._id, force);
      setIsDeleting(false);
      onSuccess();
      onClose();
    } catch (err: any) {
      setIsDeleting(false);
      if (err.hasProducts) {
        setHasProductsWarning(true);
        setProductCount(err.productCount || productCountDisplay);
        setError(err.message);
      } else {
        setError(err.message || 'Failed to delete category');
      }
    }
  };

  const handleDeactivate = async () => {
    setIsDeleting(true);
    try {
      await adminCategoryService.toggleStatus(category._id, false);
      setIsDeleting(false);
      onSuccess();
      onClose();
    } catch (err: any) {
      setIsDeleting(false);
      setError(err.message || 'Failed to deactivate category');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-gray-100 overflow-hidden animate-in fade-in duration-200">
        {/* Header */}
        <div className="p-6 pb-0 flex items-start justify-between">
          <div className="w-11 h-11 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <button
            onClick={onClose}
            disabled={isDeleting}
            className="p-1 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-gray-900">
              Delete Category "{category.name || category.title}"?
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              This will remove the category from MongoDB Atlas and clean up its Cloudinary asset.
            </p>
          </div>

          {/* Product Association Warning */}
          {(productCountDisplay > 0 || hasProductsWarning) && (
            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Associated Products Detected</span>
              </div>
              <p className="text-xs text-amber-800 leading-relaxed">
                There are <strong>{productCount || productCountDisplay} active product(s)</strong> tagged under this category ({category.slug}).
                Deleting this category will leave these products uncategorized on the storefront.
              </p>
              <p className="text-[11px] text-amber-700">
                💡 <strong>Recommended:</strong> Deactivate the category instead. It hides the category from customer navigation while keeping your products safely intact.
              </p>
            </div>
          )}

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs">
              {error}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2 text-xs font-semibold text-gray-600 hover:text-gray-800 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>

          {(productCountDisplay > 0 || hasProductsWarning) ? (
            <>
              <button
                type="button"
                onClick={handleDeactivate}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-xl transition-colors flex items-center gap-1.5"
              >
                <EyeOff className="w-3.5 h-3.5" />
                <span>Deactivate Instead</span>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(true)}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
              >
                {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                <span>Force Delete</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => handleDelete(false)}
              disabled={isDeleting}
              className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
            >
              {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
              <span>Delete Category</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

