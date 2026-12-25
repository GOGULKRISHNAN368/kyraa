import { fallbackBrokenImage, resolveImage } from '../../utils/resolveImage';
import React from 'react';
import { X, Trash2, ShoppingBag, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { Link } from 'react-router-dom';

const recoverCartThumbnail = (event: React.SyntheticEvent<HTMLImageElement>, images: string[]) => {
  const image = event.currentTarget;
  const candidates = images.filter(Boolean);
  const nextIndex = Number(image.dataset.fallbackIndex || 0) + 1;
  if (nextIndex < candidates.length) {
    image.dataset.fallbackIndex = String(nextIndex);
    image.src = resolveImage(candidates[nextIndex]);
    return;
  }
  fallbackBrokenImage(event);
};

export const CartDrawer: React.FC = () => {
  const { items, isCartOpen, closeCart, removeFromCart, updateQuantity, subtotal, totalCount, cartError, clearCartError, isUpdating } = useCart();

  if (!isCartOpen) return null;

  const freeShippingThreshold = 5000;
  const shipping = subtotal >= freeShippingThreshold ? 0 : items.reduce(
    (total, item) => total + Math.max(0, Number(item.product.shippingAmount ?? 0)) * item.quantity,
    0
  );
  const progressToFreeShipping = Math.min(100, (subtotal / freeShippingThreshold) * 100);
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  return (
    <div className="fixed inset-0 z-[150] flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-300"
        onClick={closeCart}
      />

      {/* Drawer */}
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-300">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-[#faf8f5]">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#8c6b3e]" />
            <h2 className="font-serif text-lg text-gray-900 tracking-wide font-medium">
              Shopping Bag ({totalCount})
            </h2>
          </div>
          <button
            onClick={closeCart}
            aria-label="Close bag"
            className="w-8 h-8 rounded-full hover:bg-gray-200/60 flex items-center justify-center text-gray-600 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free Shipping Progress Bar */}
        <div className="px-5 py-3 bg-[#faf8f5] border-b border-gray-200/60">
          <div className="flex items-center justify-between text-xs text-gray-600 mb-1.5 font-light">
            {remainingForFreeShipping > 0 ? (
              <span>Add <strong className="font-semibold text-gray-900">₹{remainingForFreeShipping.toLocaleString('en-IN')}</strong> for Complimentary Shipping</span>
            ) : (
              <span className="text-emerald-700 font-medium flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Complimentary Express Shipping Unlocked!
              </span>
            )}
            <span className="text-[11px] font-semibold text-gray-500">{Math.round(progressToFreeShipping)}%</span>
          </div>
          <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#b38e5d] transition-all duration-500 ease-out"
              style={{ width: `${progressToFreeShipping}%` }}
            />
          </div>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 divide-y divide-gray-100">
          {cartError && (
            <div role="alert" className="flex items-start justify-between gap-2 rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              <span>{cartError}</span>
              <button type="button" onClick={clearCartError} aria-label="Dismiss bag error" className="font-semibold">×</button>
            </div>
          )}
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 px-4">
              <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center mb-4 text-[#b38e5d]">
                <ShoppingBag className="w-8 h-8 stroke-1" />
              </div>
              <h3 className="font-serif text-xl text-gray-900 mb-1">Your bag is empty</h3>
              <p className="text-xs text-gray-500 max-w-xs mb-6 font-light leading-relaxed">
                Explore our curated bridal lehengas, festive sarees, and couture gowns to find your perfect celebration look.
              </p>
              <button
                onClick={closeCart}
                className="px-6 py-2.5 bg-[#1a1a1a] hover:bg-[#333] text-white text-xs font-semibold uppercase tracking-wider rounded-xs transition-colors cursor-pointer"
              >
                Explore Collections
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="pt-4 first:pt-0 flex gap-3.5 group">
                {/* Thumbnail */}
                <Link
                  to={`/product/${item.product.slug}`}
                  onClick={closeCart}
                  className="w-20 h-28 bg-neutral-100 rounded-sm overflow-hidden flex-shrink-0 border border-gray-100"
                >
                  <img
                    src={resolveImage(item.product.images[0])}
                    onError={(event) => recoverCartThumbnail(event, item.product.images)}
                    alt={item.product.name}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                  />
                </Link>

                {/* Info */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#b38e5d]">
                        {item.product.designer}
                      </span>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        disabled={isUpdating}
                        className="text-gray-400 hover:text-red-600 transition-colors cursor-pointer p-0.5"
                        title="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <Link
                      to={`/product/${item.product.slug}`}
                      onClick={closeCart}
                      className="text-xs font-medium text-gray-900 hover:text-[#b38e5d] line-clamp-1 mt-0.5 transition-colors"
                    >
                      {item.product.name}
                    </Link>

                    {/* Size and Color */}
                    <div className="flex items-center gap-3 mt-1 text-[11px] text-gray-500 font-light">
                      <span>Size: <strong className="font-semibold text-gray-800">{item.selectedSize}</strong></span>
                      <span className="flex items-center gap-1">
                        Color:
                        <span
                          className="w-2.5 h-2.5 rounded-full inline-block border border-gray-300"
                          style={{ backgroundColor: item.selectedColor.hex }}
                        />
                        <span className="font-semibold text-gray-800">{item.selectedColor.name}</span>
                      </span>
                    </div>
                  </div>

                  {/* Quantity and Price */}
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-50">
                    <div className="flex items-center border border-gray-200 rounded-xs">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={isUpdating}
                        className="w-6 h-6 flex items-center justify-center text-gray-600 hover:bg-gray-100 text-xs cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-7 text-center text-xs font-medium text-gray-900">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        disabled={isUpdating}
                        className="w-6 h-6 flex items-center justify-center text-gray-600 hover:bg-gray-100 text-xs cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-semibold text-gray-950">
                        ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                      </span>
                      {item.quantity > 1 && (
                        <span className="text-[10px] text-gray-400 block font-light">
                          ₹{item.product.price.toLocaleString('en-IN')} each
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-5 border-t border-gray-100 bg-[#faf8f5] space-y-3">
            <div className="space-y-1.5 text-xs text-gray-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-medium text-gray-900">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Shipping</span>
                <span className={shipping === 0 ? 'font-semibold text-emerald-700' : 'font-medium text-gray-900'}>
                  {shipping === 0 ? 'FREE' : `₹${shipping.toLocaleString('en-IN')}`}
                </span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-gray-950 pt-2 border-t border-gray-200">
                <span>Total Amount (INR)</span>
                <span>₹{(subtotal + shipping).toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/bag"
                onClick={closeCart}
                className="py-3 border border-[#6B1D2F] text-[#6B1D2F] rounded-xs text-xs font-semibold uppercase tracking-wider flex items-center justify-center"
              >
                View Bag
              </Link>
              <Link
                to="/checkout/details"
                onClick={closeCart}
                className="py-3 bg-[#6B1D2F] hover:bg-[#521422] text-white rounded-xs text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all"
              >
                Checkout
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-500 font-light">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              <span>100% Authentic Luxury Guarantee • Easy 7-Day Returns</span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

