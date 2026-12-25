import { fallbackBrokenImage, resolveImage } from '../utils/resolveImage';
import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, PackageCheck } from 'lucide-react';
import { CheckoutLayout } from '../components/checkout/CheckoutLayout';
import { CommerceOrder, checkoutApi } from '../services/checkoutService';
import { useCart } from '../context/CartContext';

const OrderSuccessPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const location = useLocation();
  const { refreshCart } = useCart();
  const [order, setOrder] = useState<CommerceOrder | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!orderId) return;
    checkoutApi.getOrder(orderId)
      .then((result) => {
        if (result.status !== 'paid' && result.status !== 'confirmed') {
          throw new Error('This order has not been confirmed yet.');
        }
        setOrder(result);
        void refreshCart();
      })
      .catch((requestError: unknown) => {
        setError(requestError instanceof Error ? requestError.message : 'Order details could not be loaded.');
      })
      .finally(() => setIsLoading(false));
  }, [orderId, refreshCart]);

  const stateEmailSent = (location.state as { emailSent?: boolean } | null)?.emailSent;
  const emailSent = stateEmailSent === true || order?.emailStatus === 'sent' || order?.confirmationEmailSent === true;

  return (
    <CheckoutLayout title="Order Confirmation" activeStep={3}>
      {isLoading ? (
        <div className="py-16 text-center text-sm text-gray-500">Loading your order…</div>
      ) : error || !order ? (
        <div role="alert" className="max-w-2xl mx-auto border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error || 'Order not found.'}</div>
      ) : (
        <div className="max-w-3xl mx-auto">
          <div className="border border-emerald-200 bg-emerald-50 p-6 sm:p-8 text-center">
            <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
            <h2 className="font-serif text-2xl text-gray-950 mt-3">Thank you for your order</h2>
            <p className="text-sm text-gray-600 mt-1">Your Kyraa pieces are being prepared with care.</p>
            <p className="text-xs text-gray-600 mt-4">Order ID: <strong className="text-gray-950">{order._id}</strong></p>
            <p className="text-xs text-gray-600 mt-1">
              Payment status: <strong className="capitalize text-gray-950">{order.paymentStatus === 'pending' ? 'Cash on Delivery' : order.paymentStatus}</strong>
            </p>
            {emailSent ? (
              <p className="text-xs text-emerald-800 mt-2">We&apos;ve sent your confirmation to {order.customerEmail || 'your registered email address'}.</p>
            ) : (
              <p className="text-xs text-amber-800 mt-2">Your order is confirmed. We&apos;ll email your confirmation shortly.</p>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-4 mt-5">
            <section className="border border-gray-200 p-4">
              <h3 className="font-serif text-base text-gray-950 mb-2 flex items-center gap-2"><PackageCheck className="w-4 h-4 text-[#8c6b3e]" /> Estimated Delivery</h3>
              <p className="text-xs text-gray-600">{new Date(order.estimatedDelivery).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            </section>
            <section className="border border-gray-200 p-4">
              <h3 className="font-serif text-base text-gray-950 mb-2">Delivery Address</h3>
              <p className="text-xs font-semibold text-gray-900">{order.addressSnapshot.fullName} · {order.addressSnapshot.mobile}</p>
              <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                {order.addressSnapshot.addressLine1}{order.addressSnapshot.addressLine2 ? `, ${order.addressSnapshot.addressLine2}` : ''}, {order.addressSnapshot.city}, {order.addressSnapshot.state} — {order.addressSnapshot.pincode}
              </p>
            </section>
          </div>

          <section className="border border-gray-200 mt-4 p-4">
            <h3 className="font-serif text-base text-gray-950 mb-3">Items in this order</h3>
            <div className="divide-y divide-gray-100">
              {order.items.map((item, index) => (
                <div key={`${item.productId}-${index}`} className="py-3 first:pt-0 last:pb-0 flex gap-3 items-center">
                  <img src={resolveImage(item.image)} onError={fallbackBrokenImage} alt={item.name} className="w-14 h-[70px] object-cover object-top bg-gray-100" />
                  <div className="flex-1">
                    <p className="text-xs font-medium text-gray-900">{item.name}</p>
                    <p className="text-[11px] text-gray-500 mt-1">Size {item.size} · {item.color} · Qty {item.quantity}</p>
                  </div>
                  <p className="text-xs font-semibold text-gray-900">₹{item.lineTotal.toLocaleString('en-IN')}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-200 pt-3 mt-3 flex justify-between text-sm font-semibold text-gray-950">
              <span>Order Total</span><span>₹{order.total.toLocaleString('en-IN')}</span>
            </div>
          </section>

          <Link to="/" className="mt-5 inline-flex w-full justify-center py-3 bg-[#6B1D2F] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#521422]">
            Continue Shopping
          </Link>
        </div>
      )}
    </CheckoutLayout>
  );
};

export default OrderSuccessPage;
