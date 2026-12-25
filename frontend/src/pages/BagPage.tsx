import { fallbackBrokenImage, resolveImage } from '../utils/resolveImage';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CartItem, useCart } from '../context/CartContext';
import { CheckoutLayout } from '../components/checkout/CheckoutLayout';
import { OrderSummary, SummaryItem } from '../components/checkout/OrderSummary';
import { AvailableCoupon, BagSummary, checkoutApi } from '../services/checkoutService';
import { useAuthModal } from '../context/AuthModalContext';

const EMPTY_PRICING: BagSummary = {
  items: [],
  subtotal: 0,
  shipping: 0,
  discount: 0,
  total: 0,
  couponCode: ''
};

const toSummaryItem = (item: CartItem): SummaryItem => ({
  id: item.id,
  name: item.product.name,
  image: item.product.images[0] || '',
  details: `Size ${item.selectedSize} · ${item.selectedColor.name}`,
  quantity: item.quantity,
  unitPrice: item.product.price,
  lineTotal: item.product.price * item.quantity
});

export const BagPage: React.FC = () => {
  const { items, isLoading, isUpdating, cartError, clearCartError, removeFromCart, updateQuantity } = useCart();
  const { user, isLoading: isAuthLoading } = useAuth();
  const { openAuthModal } = useAuthModal();
  const navigate = useNavigate();
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponMessage, setCouponMessage] = useState('');
  const [pricing, setPricing] = useState(EMPTY_PRICING);
  const [pageError, setPageError] = useState('');
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [offers, setOffers] = useState<AvailableCoupon[]>([]);
  const quoteSequence = useRef(0);

  const localSubtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [items]
  );
  const summaryItems = useMemo(() => items.map(toSummaryItem), [items]);

  useEffect(() => {
    if (!items.length) { setOffers([]); return; }
    void checkoutApi.availableCoupons(localSubtotal, [...new Set(items.map((item) => item.product.id))]).then(setOffers).catch(() => setOffers([]));
  }, [items, localSubtotal]);

  useEffect(() => {
    if (isAuthLoading || isLoading) return;
    if (!items.length) {
      setPricing(EMPTY_PRICING);
      setPageError('');
      return;
    }

    const sequence = ++quoteSequence.current;
    const getQuote = user
      ? checkoutApi.getBag(appliedCoupon)
      : checkoutApi.quoteBag(items, appliedCoupon);
    getQuote.then((quote) => {
      if (sequence === quoteSequence.current) {
        setPricing({ ...EMPTY_PRICING, ...quote });
        setPageError('');
      }
    }).catch((error: unknown) => {
      if (sequence !== quoteSequence.current) return;
      setPricing({
        ...EMPTY_PRICING,
        subtotal: localSubtotal,
        shipping: localSubtotal >= 5000 ? 0 : items.reduce(
          (sum, item) => sum + Math.max(0, Number(item.product.shippingAmount ?? 0)) * item.quantity,
          0
        ),
        total: localSubtotal + (localSubtotal >= 5000 ? 0 : items.reduce(
          (sum, item) => sum + Math.max(0, Number(item.product.shippingAmount ?? 0)) * item.quantity,
          0
        ))
      });
      setPageError(error instanceof Error ? error.message : 'Prices could not be verified right now.');
    });
  }, [items, user, isAuthLoading, isLoading, appliedCoupon, localSubtotal]);

  const applyCoupon = async () => {
    if (!couponInput.trim() || !items.length) return;
    setIsApplyingCoupon(true);
    setCouponMessage('');
    try {
      const quote = user
        ? await checkoutApi.getBag(couponInput.trim())
        : await checkoutApi.quoteBag(items, couponInput.trim());
      setAppliedCoupon(couponInput.trim());
      setPricing({ ...EMPTY_PRICING, ...quote });
      if (quote.couponCode) {
        setCouponMessage(`${quote.couponCode} applied successfully.`);
        sessionStorage.setItem('kyraa_checkout_coupon', quote.couponCode);
      } else {
        setCouponMessage('That coupon code is not valid.');
        sessionStorage.removeItem('kyraa_checkout_coupon');
      }
      setPageError('');
    } catch (error) {
      setCouponMessage(error instanceof Error ? error.message : 'The coupon could not be applied.');
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const changeQuantity = async (itemId: string, quantity: number) => {
    clearCartError();
    await updateQuantity(itemId, quantity);
  };

  const proceedToCheckout = () => {
    sessionStorage.setItem('kyraa_checkout_coupon', pricing.couponCode || '');
    if (user) navigate('/checkout/address');
    else openAuthModal('/checkout/address');
  };

  const applyOffer = async (code: string) => { setCouponInput(code); setIsApplyingCoupon(true); try { const quote = user ? await checkoutApi.getBag(code) : await checkoutApi.quoteBag(items, code); setAppliedCoupon(code); setPricing({ ...EMPTY_PRICING, ...quote }); setCouponMessage(`${quote.couponCode} applied successfully.`); sessionStorage.setItem('kyraa_checkout_coupon', quote.couponCode); } catch (error) { setCouponMessage(error instanceof Error ? error.message : 'The coupon could not be applied.'); } finally { setIsApplyingCoupon(false); } };
  const removeCoupon = () => { setCouponInput(''); setAppliedCoupon(''); setCouponMessage(''); sessionStorage.removeItem('kyraa_checkout_coupon'); };

  return (
    <CheckoutLayout title="Your Shopping Bag" activeStep={0}>
      {isLoading ? (
        <div className="py-16 text-center text-sm text-gray-500">Loading your bag…</div>
      ) : items.length === 0 ? (
        <div className="border border-gray-200 bg-[#FAF8F5] text-center px-5 py-14 sm:py-20">
          <h2 className="font-serif text-xl sm:text-2xl text-gray-900">Your bag is waiting for something beautiful</h2>
          <p className="text-sm text-gray-500 font-light mt-2 mb-6">Explore our collections and find your celebration look.</p>
          <Link
            to="/collection/women/lehengas"
            className="inline-flex px-6 py-3 bg-[#6B1D2F] hover:bg-[#521422] text-white text-xs font-semibold uppercase tracking-wider rounded-xs"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-[minmax(0,1.5fr)_minmax(300px,0.8fr)] gap-5 lg:gap-8 items-start pb-20 lg:pb-0">
          <section className="space-y-3">
            {cartError && (
              <div role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{cartError}</div>
            )}
            {pageError && (
              <div role="alert" className="border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">{pageError}</div>
            )}
            {items.map((item) => (
              <article key={item.id} className="flex gap-3 sm:gap-5 border border-gray-200 p-3 sm:p-4 bg-white">
                <Link to={`/product/${item.product.slug}`} className="w-24 sm:w-32 aspect-[3/4] bg-gray-100 flex-shrink-0 overflow-hidden">
                  <img src={resolveImage(item.product.images[0])} onError={fallbackBrokenImage} alt={item.product.name} className="w-full h-full object-cover object-top" />
                </Link>
                <div className="flex-1 min-w-0 flex flex-col">
                  <div className="flex justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-[#8c6b3e] font-semibold">{item.product.designer}</p>
                      <Link to={`/product/${item.product.slug}`} className="block text-sm font-medium text-gray-900 mt-1 hover:text-[#6B1D2F]">
                        {item.product.name}
                      </Link>
                    </div>
                    <button
                      type="button"
                      onClick={() => void removeFromCart(item.id)}
                      disabled={isUpdating}
                      aria-label={`Remove ${item.product.name}`}
                      className="text-gray-400 hover:text-red-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Size: <strong className="text-gray-800">{item.selectedSize}</strong></p>
                  <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                    Colour:
                    <span className="inline-block w-3 h-3 rounded-full border border-gray-300" style={{ backgroundColor: item.selectedColor.hex }} />
                    <strong className="text-gray-800">{item.selectedColor.name}</strong>
                  </p>
                  <div className="mt-auto pt-3 flex items-end justify-between gap-2">
                    <div className="flex items-center border border-gray-300 rounded-xs">
                      <button type="button" aria-label="Decrease quantity" onClick={() => void changeQuantity(item.id, item.quantity - 1)} disabled={isUpdating} className="w-8 h-8 flex justify-center items-center text-gray-600 hover:bg-gray-100 disabled:opacity-40">
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-xs">{item.quantity}</span>
                      <button type="button" aria-label="Increase quantity" onClick={() => void changeQuantity(item.id, item.quantity + 1)} disabled={isUpdating || item.quantity >= 20} className="w-8 h-8 flex justify-center items-center text-gray-600 hover:bg-gray-100 disabled:opacity-40">
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <p className="text-sm font-semibold text-gray-950">₹{(item.product.price * item.quantity).toLocaleString('en-IN')}</p>
                  </div>
                </div>
              </article>
            ))}
          </section>

          <div className="space-y-4 lg:sticky lg:top-28">
            <OrderSummary
              items={summaryItems}
              subtotal={pricing.subtotal || localSubtotal}
              shipping={pricing.shipping}
              discount={pricing.discount}
              total={pricing.total || (localSubtotal + pricing.shipping - pricing.discount)}
              couponCode={couponInput}
              onCouponChange={(value) => setCouponInput(value)}
              onCouponApply={() => void applyCoupon()}
              couponMessage={couponMessage}
              isApplyingCoupon={isApplyingCoupon}
            offers={offers}
            onApplyOffer={applyOffer}
            onRemoveCoupon={removeCoupon}
            />
            <button
              type="button"
              onClick={proceedToCheckout}
              className="hidden lg:flex w-full py-3.5 bg-[#6B1D2F] hover:bg-[#521422] text-white rounded-xs text-xs font-semibold uppercase tracking-wider items-center justify-center shadow-md"
            >
              Proceed to Checkout
            </button>
            <p className="text-[11px] text-gray-500 text-center">Secure checkout · Easy 7-day returns</p>
          </div>
          <button
            type="button"
            onClick={proceedToCheckout}
            className="lg:hidden fixed bottom-0 left-0 right-0 z-30 py-4 bg-[#6B1D2F] text-white text-center text-xs font-semibold uppercase tracking-wider shadow-lg"
          >
            Proceed to Checkout · ₹{pricing.total || (localSubtotal + pricing.shipping - pricing.discount)}
          </button>
        </div>
      )}
    </CheckoutLayout>
  );
};
