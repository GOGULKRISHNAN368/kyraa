import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CircleAlert } from 'lucide-react';
import { CheckoutLayout } from '../components/checkout/CheckoutLayout';
import { CommerceOrder, checkoutApi } from '../services/checkoutService';

const OrderFailurePage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const [order, setOrder] = useState<CommerceOrder | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!orderId) return;
    checkoutApi.getOrder(orderId)
      .then(setOrder)
      .catch((requestError: unknown) => {
        setError(requestError instanceof Error ? requestError.message : 'Payment status could not be loaded.');
      });
  }, [orderId]);

  return (
    <CheckoutLayout title="Payment Status" activeStep={3}>
      <div className="max-w-xl mx-auto border border-gray-200 p-6 sm:p-9 text-center">
        <CircleAlert className="w-11 h-11 text-amber-600 mx-auto" />
        <h2 className="font-serif text-2xl text-gray-950 mt-3">Payment not completed</h2>
        <p className="text-sm text-gray-600 mt-2">
          Your bag is still saved. You can retry securely without entering your details again.
        </p>
        {order && (
          <p className="text-xs text-gray-500 mt-3">Order {order._id} · ₹{order.total.toLocaleString('en-IN')}</p>
        )}
        {error && <p role="alert" className="text-xs text-red-700 mt-3">{error}</p>}
        {order && order.status === 'pending' && (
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
