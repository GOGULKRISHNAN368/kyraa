import { resolveImage } from '../services/resolveImage';
import React from 'react';
import { AlertTriangle, Trash2, X, Loader2 } from 'lucide-react';
import { AdminProduct } from '../types';

interface DeleteProductModalProps {
  product: AdminProduct;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  isDeleting: boolean;
}

export const DeleteProductModal: React.FC<DeleteProductModalProps> = ({
  product,
  isOpen,
  onClose,
  onConfirm,
  isDeleting
}) => {
  if (!isOpen) return null;

  const thumbnail =
    product.images?.find((i) => i.isPrimary)?.url ||
    product.images?.[0]?.url ||
    product.thumbnail ||
    '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-gray-100 overflow-hidden transform transition-all">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-semibold text-gray-900">Delete Dress</h3>
              <p className="text-xs text-gray-500">Confirm permanent catalog removal</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isDeleting}
            className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <p className="text-sm text-gray-600">
            Are you sure you want to delete <strong className="text-gray-900 font-semibold">{product.name}</strong>?
            This will permanently remove the dress and its local media files from the live store and database.
          </p>

          {/* Product Preview Card */}
          <div className="flex items-center gap-3.5 p-3.5 bg-gray-50 rounded-xl border border-gray-200/80">
            {thumbnail ? (
              <img
                src={resolveImage(thumbnail)}
                alt={product.name}
                className="w-14 h-18 object-cover rounded-lg border border-gray-200 shrink-0"
              />
            ) : (
              <div className="w-14 h-18 bg-gray-200 rounded-lg shrink-0 flex items-center justify-center text-xs text-gray-400">
                No Img
              </div>
            )}
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-semibold text-[#8c6b3e] uppercase tracking-wider block">
                {product.brand || product.designer || 'KYRAA ATELIER'}
              </span>
              <h4 className="text-xs font-semibold text-gray-900 truncate">{product.name}</h4>
              <p className="text-[11px] text-gray-500 font-mono mt-0.5">SKU: {product.sku || product.productId}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] font-semibold text-gray-700 bg-white px-2 py-0.5 rounded-sm border border-gray-200">
                  {product.categoryTitle || product.category}
                </span>
                <span className="text-xs font-bold text-gray-900">
                  ₹{Number(product.price).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          <div className="p-3 bg-amber-50 rounded-lg border border-amber-200/60 text-xs text-amber-800">
            <strong>Note:</strong> If you only wish to temporarily hide this dress from customers, you can set its status to <em>Inactive</em> instead.
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 p-5 bg-gray-50 border-t border-gray-100">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2.5 rounded-lg border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-all"
          >
            {isDeleting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Deleting Dress...</span>
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                <span>Delete Permanently</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

