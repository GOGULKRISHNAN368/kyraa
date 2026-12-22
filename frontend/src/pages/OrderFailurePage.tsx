import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CircleAlert, Clock3 } from 'lucide-react';
import { CheckoutLayout } from '../components/checkout/CheckoutLayout';
import { CommerceOrder, checkoutApi } from '../services/checkoutService';
import { useCart } from '../context/CartContext';

const OrderFailurePage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshCart } = useCart();
  const [order, setOrder] = useState<CommerceOrder | null>(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<'loading' | 'pending' | 'failed' | 'unknown'>('loading');

  useEffect(() => {
    if (!orderId) return;
    const cashfreeOrderId = searchParams.get('cashfree_order_id');
    if (cashfreeOrderId) {
      void checkoutApi.verifyPayment({ orderId, cashfreeOrderId })
        .then(async (result) => {
          if (result.status === 'paid') {
            await refreshCart();
            sessionStorage.removeItem('kyraa_checkout_coupon');
            navigate(`/order-success/${orderId}`, {
              replace: true,
              state: { emailSent: result.emailSent }
            });
            return;
          }
          setStatus(result.status === 'failed' ? 'failed' : 'pending');
          void checkoutApi.getOrder(orderId).then(setOrder).catch(() => undefined);
        })
        .catch((requestError: unknown) => {
          setStatus('unknown');
          setError(requestError instanceof Error ? requestError.message : 'Payment status could not be verified.');
        });
      return;
    }
    checkoutApi.getOrder(orderId)
      .then((result) => {
        setOrder(result);
        setStatus(result.status === 'pending' ? 'pending' : 'failed');
      })
      .catch((requestError: unknown) => {
        setError(requestError instanceof Error ? requestError.message : 'Payment status could not be loaded.');
      });
  }, [navigate, orderId, refreshCart, searchParams]);

  return (
    <CheckoutLayout title="Payment Status" activeStep={3}>
      <div className="max-w-xl mx-auto border border-gray-200 p-6 sm:p-9 text-center">
        {status === 'pending' ? (
          <>
            <Clock3 className="w-11 h-11 text-amber-600 mx-auto" />
            <h2 className="font-serif text-2xl text-gray-950 mt-3">Payment is processing</h2>
            <p className="text-sm text-gray-600 mt-2">
              Please wait while we confirm the payment with Cashfree. No duplicate charge or order will be created.
            </p>
          </>
        ) : status === 'loading' ? (
          <>
            <Clock3 className="w-11 h-11 text-gray-500 mx-auto" />
            <h2 className="font-serif text-2xl text-gray-950 mt-3">Checking payment status</h2>
          </>
        ) : (
          <>
            <CircleAlert className="w-11 h-11 text-amber-600 mx-auto" />
            <h2 className="font-serif text-2xl text-gray-950 mt-3">
              {status === 'failed' ? 'Payment failed' : 'Payment status could not be confirmed'}
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              Your bag is still saved. You can retry securely after the gateway confirms the payment outcome.
            </p>
          </>
        )}
        {order && (
          <p className="text-xs text-gray-500 mt-3">Order {order._id} · ₹{order.total.toLocaleString('en-IN')}</p>
        )}
        {error && <p role="alert" className="text-xs text-red-700 mt-3">{error}</p>}
        {order && order.status === 'pending' && status === 'failed' && (
          <Link to={`/checkout/payment?retry=${encodeURIComponent(order._id)}`} className="mt-6 inline-flex w-full justify-center py-3.5 bg-[#6B1D2F] text-white text-xs uppercase tracking-wider font-semibold hover:bg-[#521422]">
            Retry Payment
          </Link>
        )}
        <Link to="/bag" className="mt-4 inline-block text-xs text-[#8c6b3e] underline">Return to bag</Link>
      </div>
    </CheckoutLayout>
  );
};

export default OrderFailurePage;
