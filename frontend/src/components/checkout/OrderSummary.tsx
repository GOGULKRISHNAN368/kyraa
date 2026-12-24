import { fallbackBrokenImage, resolveImage } from '../../utils/resolveImage';
import React from 'react';
import { ShoppingBag } from 'lucide-react';
import type { AvailableCoupon } from '../../services/checkoutService';

export interface SummaryItem {
  id: string;
  name: string;
  image: string;
  details: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

interface OrderSummaryProps {
  items: SummaryItem[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  couponCode?: string;
  onCouponChange?: (value: string) => void;
  onCouponApply?: () => void;
  couponMessage?: string;
  isApplyingCoupon?: boolean;
  offers?: AvailableCoupon[];
  onApplyOffer?: (code: string) => void;
  onRemoveCoupon?: () => void;
}

const money = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

export const OrderSummary: React.FC<OrderSummaryProps> = ({
  items,
  subtotal,
  shipping,
  discount,
  total,
  couponCode = '',
  onCouponChange,
  onCouponApply,
  couponMessage,
  isApplyingCoupon = false
  , offers = [], onApplyOffer, onRemoveCoupon
}) => (
  <aside className="rounded-sm border border-gray-200 bg-[#FAF8F5] p-4 sm:p-5">
    <h2 className="font-serif text-lg text-gray-950 flex items-center gap-2 pb-3 border-b border-gray-200">
      <ShoppingBag className="w-4 h-4 text-[#8c6b3e]" />
      Order Summary
    </h2>
    <div className="space-y-3 py-4 max-h-[360px] overflow-y-auto">
      {items.map((item) => (
        <div key={item.id} className="flex gap-3">
          <div className="w-14 h-[72px] bg-white border border-gray-200 overflow-hidden flex-shrink-0">
            <img src={resolveImage(item.image)} onError={fallbackBrokenImage} alt={item.name} className="w-full h-full object-cover object-top" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-gray-900 line-clamp-2">{item.name}</p>
            <p className="text-[11px] text-gray-500 mt-1">{item.details} · Qty {item.quantity}</p>
            <p className="text-xs font-semibold text-gray-900 mt-1">{money(item.lineTotal)}</p>
          </div>
        </div>
      ))}
      {items.length === 0 && <p className="text-xs text-gray-500">Your bag is empty.</p>}
    </div>

    {onCouponChange && onCouponApply && (
      <div className="py-3 border-y border-gray-200">
        <label htmlFor="coupon-code" className="block text-[11px] font-semibold uppercase tracking-wider text-gray-700 mb-1.5">
          Coupon Code
        </label>
        <div className="flex gap-2">
          <input
            id="coupon-code"
            value={couponCode}
            onChange={(event) => onCouponChange(event.target.value)}
            placeholder="Enter code"
            className="min-w-0 flex-1 border border-gray-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#6B1D2F]"
          />
          <button
            type="button"
            disabled={isApplyingCoupon || !couponCode.trim()}
            onClick={onCouponApply}
            className="px-3 py-2 bg-[#1a1a1a] text-white text-[10px] font-semibold uppercase tracking-wider disabled:opacity-50"
          >
            {isApplyingCoupon ? 'Applying' : 'Apply'}
          </button>
        </div>
        {couponMessage && <p className="text-[11px] mt-1.5 text-[#6B1D2F]">{couponMessage}</p>}
        {couponCode && onRemoveCoupon && <button type="button" onClick={onRemoveCoupon} className="mt-2 min-h-10 text-xs font-semibold text-[#6B1D2F] underline">Remove coupon</button>}
        {offers.length > 0 && onApplyOffer && <details className="mt-3"><summary className="cursor-pointer py-2 text-xs font-semibold text-[#6B1D2F]">Offers for you ({offers.length})</summary><div className="space-y-2">{offers.map((offer) => <div key={offer._id} className="flex items-center justify-between gap-3 rounded-lg border border-[#eadbd2] bg-white p-2"><div><p className="text-xs font-bold">{offer.code}</p><p className="text-[10px] text-gray-500">{offer.type==='percentage'?`${offer.value}% off${offer.maxDiscount?`, up to ₹${offer.maxDiscount}`:''}`:`₹${offer.value} off`} · Min ₹{offer.minPurchase}</p></div><button type="button" onClick={()=>onApplyOffer(offer.code)} className="min-h-10 rounded-md bg-[#6B1D2F] px-3 text-[10px] font-semibold text-white">Apply</button></div>)}</div></details>}
      </div>
    )}

    <div className="space-y-2 pt-4 text-xs text-gray-600">
      <div className="flex justify-between"><span>Subtotal</span><span>{money(subtotal)}</span></div>
      <div className="flex justify-between"><span>Shipping</span><span>{shipping === 0 ? 'Complimentary' : money(shipping)}</span></div>
      {discount > 0 && <div className="flex justify-between text-emerald-700"><span>Discount</span><span>−{money(discount)}</span></div>}
      <div className="flex justify-between border-t border-gray-200 pt-3 text-sm font-semibold text-gray-950">
        <span>Total</span><span>{money(total)}</span>
      </div>
      <p className="text-[10px] text-gray-500">All prices are in Indian Rupees (INR).</p>
    </div>
  </aside>
);
