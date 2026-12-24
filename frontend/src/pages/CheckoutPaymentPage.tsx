import React, { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Banknote, Landmark } from 'lucide-react';
import { CheckoutLayout } from '../components/checkout/CheckoutLayout';
import { OrderSummary, SummaryItem } from '../components/checkout/OrderSummary';
import { useCart } from '../context/CartContext';
import {
  BagSummary,
  CommerceOrder,
  ShippingAddress,
  checkoutApi
} from '../services/checkoutService';

type PaymentMethod = 'cashfree' | 'cod';

interface CashfreeCheckoutOptions {
  paymentSessionId: string;
  redirectTarget: '_modal' | '_self' | '_top';
}

interface CashfreeInstance {
  checkout: (options: CashfreeCheckoutOptions) => Promise<{
    orderStatus?: string;
    orderId?: string;
    paymentDetails?: unknown;
  }>;
}

declare global {
  interface Window {
    Cashfree?: (options: { mode: 'sandbox' | 'production' }) => CashfreeInstance;
  }
}

const loadCashfree = async () => {
  if (window.Cashfree) return true;
  const existingScript = document.querySelector<HTMLScriptElement>('script[data-cashfree-checkout]');
  if (existingScript) {
    await new Promise<void>((resolve, reject) => {
      existingScript.addEventListener('load', () => resolve(), { once: true });
      existingScript.addEventListener('error', () => reject(new Error('The secure payment window could not be loaded.')), { once: true });
    });
    return Boolean(window.Cashfree);
  }
  await new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
    script.async = true;
    script.dataset.cashfreeCheckout = 'true';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('The secure payment window could not be loaded.'));
    document.body.appendChild(script);
  });
  return Boolean(window.Cashfree);
};

const CheckoutPaymentPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const retryOrderId = searchParams.get('retry');
  const { items, refreshCart } = useCart();
  const [selectedAddress, setSelectedAddress] = useState<ShippingAddress | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cashfree');
  const [options, setOptions] = useState<{ codEnabled: boolean; cashfreeEnabled: boolean; cashfreeMode: 'sandbox' | 'production' } | null>(null);
  const [retryOrder, setRetryOrder] = useState<CommerceOrder | null>(null);
  const [pricing, setPricing] = useState<BagSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const loadCheckout = async () => {
      try {
        const [savedAddresses, paymentOptions, bag] = await Promise.all([
          checkoutApi.listAddresses(),
          checkoutApi.paymentOptions(),
          checkoutApi.getBag(sessionStorage.getItem('kyraa_checkout_coupon') || '')
        ]);
        if (!savedAddresses.length) {
          navigate('/checkout/address', { replace: true });
          return;
        }
        setOptions(paymentOptions);
        setPaymentMethod(
          paymentOptions.cashfreeEnabled
            ? 'cashfree'
            : paymentOptions.codEnabled ? 'cod' : 'cashfree'
        );
        setPricing(bag);

        if (retryOrderId) {
          const existingOrder = await checkoutApi.getOrder(retryOrderId);
          if (existingOrder.status !== 'pending') {
            navigate(`/order-success/${existingOrder._id}`, { replace: true });
            return;
          }
          setRetryOrder(existingOrder);
          const orderAddress = savedAddresses.find((entry) => entry._id === existingOrder.address);
          if (orderAddress) setSelectedAddress(orderAddress);
        }

        const selectedId = sessionStorage.getItem('kyraa_selected_address');
        const selected = savedAddresses.find((entry) => entry._id === selectedId)
          || savedAddresses.find((entry) => entry.isDefault)
          || savedAddresses[0];
        setSelectedAddress((current) => current || selected);
        if (selected) sessionStorage.setItem('kyraa_selected_address', selected._id);
      } catch (error) {
        setFormError(error instanceof Error ? error.message : 'Payment details could not be loaded.');
      } finally {
        setIsLoading(false);
      }
    };
    void loadCheckout();
  }, [navigate, retryOrderId]);

  const summaryItems = useMemo<SummaryItem[]>(() => {
    if (retryOrder) {
      return retryOrder.items.map((item, index) => ({
        id: `${retryOrder._id}-${index}`,
        name: item.name,
        image: item.image,
        details: `Size ${item.size} · ${item.color}`,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        lineTotal: item.lineTotal
      }));
    }
    return items.map((item) => ({
      id: item.id,
      name: item.product.name,
      image: item.product.images[0] || '',
      details: `Size ${item.selectedSize} · ${item.selectedColor.name}`,
      quantity: item.quantity,
      unitPrice: item.product.price,
      lineTotal: item.product.price * item.quantity
    }));
  }, [items, retryOrder]);

  const displayOrder = retryOrder;
  const total = displayOrder?.total ?? pricing?.total ?? 0;
  const activeAddress = selectedAddress || (displayOrder ? {
    _id: displayOrder.address,
    ...displayOrder.addressSnapshot,
    isDefault: false
  } : null);

  const startPayment = async (event: FormEvent) => {
    event.preventDefault();
    if (!activeAddress) {
      setFormError('Choose a saved delivery address before paying.');
      return;
    }
    if (paymentMethod === 'cashfree' && !options?.cashfreeEnabled) {
      setFormError('Cashfree is not configured. Please choose another payment method.');
      return;
    }
    if (paymentMethod === 'cod' && !options?.codEnabled) {
      setFormError('Cash on Delivery is currently unavailable.');
      return;
    }

    setFormError('');
    setIsSubmitting(true);
    try {
      const order = retryOrder || await checkoutApi.createOrder(
        activeAddress._id,
        sessionStorage.getItem('kyraa_checkout_coupon') || ''
      );
      if (paymentMethod === 'cod') {
        const placed = await checkoutApi.createPayment(order._id, 'cod');
        await refreshCart();
        sessionStorage.removeItem('kyraa_checkout_coupon');
        navigate(`/order-success/${order._id}`, {
          state: { emailSent: 'emailSent' in placed ? placed.emailSent : false }
        });
        return;
      }

      if (paymentMethod === 'cashfree') {
        const paymentOrder = await checkoutApi.createPayment(order._id, 'cashfree');
        if (!('paymentSessionId' in paymentOrder)) {
          throw new Error('The payment provider did not return a valid payment session.');
        }
        if (!(await loadCashfree()) || !window.Cashfree) {
          throw new Error('The secure payment window could not be loaded. Please try again.');
        }
        const cashfree = window.Cashfree({ mode: options?.cashfreeMode || 'sandbox' });
        try {
          const result = await cashfree.checkout({
            paymentSessionId: paymentOrder.paymentSessionId,
            redirectTarget: '_self'
          });
          const checkoutOrderId = result.orderId || paymentOrder.cashfreeOrderId;
          navigate(`/payment/cashfree/return/${order._id}?cashfree_order_id=${encodeURIComponent(checkoutOrderId)}`, { replace: true });
          return;
        } catch {
          navigate(`/payment/cashfree/return/${order._id}?cashfree_order_id=${encodeURIComponent(paymentOrder.cashfreeOrderId)}`, { replace: true });
          return;
        }
      }

      throw new Error('Choose Cashfree or Cash on Delivery.');
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'We could not start your payment. Please try again.');
      setIsSubmitting(false);
    }
  };

  const methods: Array<{ value: PaymentMethod; label: string; description: string; icon: React.ReactNode }> = [
    { value: 'cashfree', label: 'Cashfree', description: 'UPI, cards, wallets and net banking', icon: <Landmark className="w-4 h-4" /> }
  ];
  const availableMethods = methods.filter((method) => method.value === 'cashfree' && options?.cashfreeEnabled);

  return (
    <CheckoutLayout title="Payment" activeStep={3}>
      {isLoading ? (
        <div className="py-16 text-center text-sm text-gray-500">Preparing your secure checkout…</div>
      ) : (
        <form onSubmit={(event) => void startPayment(event)} className="grid lg:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.8fr)] gap-5 lg:gap-8 items-start pb-20 lg:pb-0">
          <div className="space-y-5">
            {activeAddress && (
              <section className="border border-gray-200 p-4 sm:p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-serif text-lg text-gray-950">Delivering to</h2>
                  <Link to="/checkout/address" className="text-xs text-[#8c6b3e] underline">Change</Link>
                </div>
                <p className="text-sm font-semibold text-gray-900">{activeAddress.fullName} · {activeAddress.type}</p>
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                  {activeAddress.addressLine1}{activeAddress.addressLine2 ? `, ${activeAddress.addressLine2}` : ''}{activeAddress.landmark ? `, ${activeAddress.landmark}` : ''}, {activeAddress.city}, {activeAddress.state} — {activeAddress.pincode}
                </p>
                <p className="text-xs text-gray-600 mt-1">{activeAddress.mobile}</p>
              </section>
            )}

            <section className="border border-gray-200 p-4 sm:p-5">
              <h2 className="font-serif text-lg text-gray-950 mb-4">Choose Payment Method</h2>
              <div className="space-y-2">
                {availableMethods.map((method) => (
                  <label key={method.value} className={`flex items-center gap-3 p-3 border cursor-pointer ${paymentMethod === method.value ? 'border-[#6B1D2F] bg-[#FAF8F5]' : 'border-gray-200'}`}>
                    <input type="radio" name="payment-method" checked={paymentMethod === method.value} onChange={() => setPaymentMethod(method.value)} className="accent-[#6B1D2F]" />
                    <span className="w-8 h-8 bg-white border border-gray-200 flex items-center justify-center text-[#8c6b3e]">{method.icon}</span>
                    <span className="flex-1">
                      <span className="block text-xs font-semibold text-gray-900">{method.label}</span>
                      <span className="block text-[11px] text-gray-500 mt-0.5">{method.description}</span>
                    </span>
                  </label>
                ))}
                {options?.codEnabled && (
                  <label className={`flex items-center gap-3 p-3 border cursor-pointer ${paymentMethod === 'cod' ? 'border-[#6B1D2F] bg-[#FAF8F5]' : 'border-gray-200'}`}>
                    <input type="radio" name="payment-method" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="accent-[#6B1D2F]" />
                    <span className="w-8 h-8 bg-white border border-gray-200 flex items-center justify-center text-[#8c6b3e]"><Banknote className="w-4 h-4" /></span>
                    <span>
                      <span className="block text-xs font-semibold text-gray-900">Cash on Delivery</span>
                      <span className="block text-[11px] text-gray-500 mt-0.5">Pay when your order arrives</span>
                    </span>
                  </label>
                )}
              </div>
              {!options?.cashfreeEnabled && (
                <p className="mt-3 text-[11px] text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2">
                  Online payment is unavailable right now. Please use Cash on Delivery if it is available.
                </p>
              )}
            </section>

            {formError && <p role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{formError}</p>}
            <button type="submit" disabled={isSubmitting || (paymentMethod === 'cod'
              ? !options?.codEnabled
              : !options?.cashfreeEnabled)} className="hidden lg:block w-full py-3.5 bg-[#6B1D2F] hover:bg-[#521422] text-white text-xs font-semibold uppercase tracking-widest disabled:opacity-50">
              {isSubmitting ? 'Processing securely…' : paymentMethod === 'cod' ? 'Place Order' : `Pay ₹${total.toLocaleString('en-IN')}`}
            </button>
          </div>

          <div className="lg:sticky lg:top-28">
            <OrderSummary
              items={summaryItems}
              subtotal={displayOrder?.subtotal ?? pricing?.subtotal ?? 0}
              shipping={displayOrder?.shipping ?? pricing?.shipping ?? 0}
              discount={displayOrder?.discount ?? pricing?.discount ?? 0}
              total={total}
            />
          </div>
          <button type="submit" disabled={isSubmitting || (paymentMethod === 'cod'
            ? !options?.codEnabled
            : !options?.cashfreeEnabled)} className="lg:hidden fixed bottom-0 left-0 right-0 z-30 py-4 bg-[#6B1D2F] text-white text-xs font-semibold uppercase tracking-wider disabled:opacity-50">
            {isSubmitting ? 'Processing securely…' : paymentMethod === 'cod' ? 'Place Order' : `Pay ₹${total.toLocaleString('en-IN')}`}
          </button>
        </form>
      )}
    </CheckoutLayout>
  );
};

export default CheckoutPaymentPage;
