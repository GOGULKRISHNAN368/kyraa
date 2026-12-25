import { fallbackBrokenImage, resolveImage } from '../utils/resolveImage';
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { TopStrip } from '../components/TopStrip';
import { HeaderDesktop } from '../components/HeaderDesktop';
import { HeaderMobile } from '../components/HeaderMobile';
import { Footer } from '../components/Footer';
import { BackButton } from '../components/common/BackButton';
import { checkoutApi, CommerceOrder, ShippingAddress } from '../services/checkoutService';
import { ArrowLeft, Check, Clock3, MapPin, Package, Truck } from 'lucide-react';

const AccountLayout: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => <><TopStrip /><HeaderDesktop /><HeaderMobile /><main className="min-h-[55vh] bg-white py-6 sm:py-10"><div className="wrapperContainer"><div className="mx-auto max-w-6xl"><BackButton className="mb-1" /><h1 className="mb-6 font-serif text-2xl text-gray-950 sm:text-3xl">{title}</h1>{children}</div></div></main><Footer /></>;

export const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<CommerceOrder[]>([]);
  const [error, setError] = useState('');
  useEffect(() => { let active=true;const load=()=>void checkoutApi.listOrders().then(rows=>{if(active)setOrders(rows)}).catch((cause: unknown) => {if(active)setError(cause instanceof Error ? cause.message : 'Orders could not be loaded.')});load();const timer=window.setInterval(load,30000);window.addEventListener('focus',load);return()=>{active=false;clearInterval(timer);window.removeEventListener('focus',load)}; }, []);
  return <AccountLayout title="My Orders"><div className="mx-auto max-w-3xl space-y-4 pb-12">
    {error && <p role="alert" className="border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {!error && !orders.length && <div className="border border-gray-200 bg-[#FAF8F5] p-10 text-center"><h2 className="font-serif text-xl">No orders yet</h2><p className="mt-2 text-sm text-gray-500">Your Kyraa orders will appear here.</p><Link to="/collection/women/lehengas" className="mt-5 inline-block rounded-full bg-[#6B1D2F] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white">Explore collection</Link></div>}
    {orders.map((order) => <article key={order._id} className="border border-gray-200 bg-white p-4 sm:p-5"><div className="flex flex-wrap justify-between gap-2 border-b border-gray-100 pb-3"><div><p className="text-xs text-gray-500">Order placed {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN') : ''}</p><p className="mt-1 text-xs font-semibold text-gray-800">#{order._id}</p></div><span className="rounded-full bg-[#f7f2eb] px-3 py-1 text-[11px] capitalize text-[#6B1D2F]">{order.status}</span></div><div className="mt-3 flex gap-3"><img src={resolveImage(order.items[0]?.image)} onError={fallbackBrokenImage} alt="" className="h-20 w-16 bg-gray-100 object-cover" /><div className="flex-1"><p className="text-sm font-medium text-gray-900">{order.items[0]?.name || 'Kyraa order'}{order.items.length > 1 ? ` and ${order.items.length - 1} more` : ''}</p><p className="mt-1 text-xs text-gray-500">{order.items.reduce((sum, item) => sum + item.quantity, 0)} item(s) · ₹{order.total.toLocaleString('en-IN')}</p><p className="mt-1 text-xs text-gray-500">Delivery to {order.addressSnapshot.city}, {order.addressSnapshot.state}</p><Link to={`/orders/${order._id}`} className="mt-3 inline-block text-xs font-semibold text-[#6B1D2F] underline">Track order</Link></div></div></article>)}
  </div></AccountLayout>;
};

export const OrderDetailPage: React.FC = () => {
  const { id = '' } = useParams();
  const [order, setOrder] = useState<CommerceOrder | null>(null);
  const [error, setError] = useState('');

  const load = () => void checkoutApi.getOrder(id)
    .then(setOrder)
    .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Order could not be loaded.'));

  useEffect(() => {
    load();
    const timer = window.setInterval(load, 30000);
    window.addEventListener('focus', load);
    return () => { clearInterval(timer); window.removeEventListener('focus', load); };
  }, [id]);

  const cancel = async () => {
    try { setOrder(await checkoutApi.cancelOrder(id)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Order could not be cancelled.'); }
  };

  const milestones = [
    { key: 'placed', label: 'Order placed', icon: Package },
    { key: 'paymentVerified', label: 'Payment verified', icon: Check },
    { key: 'packed', label: 'Packed', icon: Package },
    { key: 'shipped', label: 'Shipped', icon: Truck },
    { key: 'outForDelivery', label: 'Out for delivery', icon: MapPin },
    { key: 'delivered', label: 'Delivered', icon: Check }
  ] as const;
  const statusRank: Record<string, number> = {
    pending: 0, paid: 1, confirmed: 1, processing: 2, packed: 2, shipped: 3,
    'out for delivery': 4, delivered: 5, cancelled: -1, failed: -1
  };
  const deliveryDate = order?.expectedDelivery || order?.estimatedDelivery;
  const rank = order ? statusRank[order.status] ?? 0 : 0;

  return <AccountLayout title="Order Tracking">
    <div className="mx-auto max-w-4xl pb-12">
      <Link to="/orders" className="mb-5 inline-flex min-h-11 items-center gap-2 text-sm text-gray-600 transition hover:text-[#6B1B2E]">
        <ArrowLeft className="h-4 w-4" /> My orders
      </Link>
      {error && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {!order && !error && <div className="h-56 animate-pulse rounded-2xl border border-[#eee5df] bg-[#faf8f6]" />}
      {order && <article className="overflow-hidden rounded-2xl border border-[#eadfd8] bg-white shadow-[0_12px_36px_rgba(45,28,24,0.06)]">
        <header className="border-b border-[#f0e8e3] bg-gradient-to-r from-[#fbf7f4] to-white px-5 py-6 sm:px-8 sm:py-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9a7d72]">Order details</p>
              <p className="mt-2 break-all text-sm text-gray-600">Order #{order._id}</p>
              {order.createdAt && <p className="mt-1 text-xs text-gray-500">Placed {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>}
            </div>
            <span className="rounded-full border border-[#e8d4cb] bg-white px-4 py-2 text-xs font-semibold capitalize tracking-wide text-[#6B1B2E]">{order.status}</span>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">
            <div><p className="text-xs text-gray-500">Expected delivery</p><p className="mt-1 font-medium text-gray-900">{deliveryDate ? new Date(deliveryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'To be confirmed'}</p></div>
            {order.trackingId && <div><p className="text-xs text-gray-500">Tracking ID</p><p className="mt-1 font-medium tracking-wide text-gray-900">{order.trackingId}</p></div>}
          </div>
        </header>

        <section className="px-5 py-7 sm:px-8 sm:py-9" aria-label="Order progress">
          <div className="mb-6 flex items-center justify-between gap-3">
            <h2 className="font-serif text-xl text-[#332621] sm:text-2xl">Your order journey</h2>
            <span className="hidden items-center gap-1.5 text-xs text-gray-500 sm:inline-flex"><Clock3 className="h-3.5 w-3.5" /> Updates refresh automatically</span>
          </div>
          <ol className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 lg:grid-cols-6 lg:gap-3">
            {milestones.map(({ key, label, icon: Icon }, index) => {
              const reached = order.milestones?.[key] || index <= rank;
              const milestoneDate = order.milestones?.[key] || (key === 'placed' ? order.createdAt : null);
              return <li key={key} className="relative flex min-w-0 flex-col items-start lg:items-center lg:text-center">
                {index < milestones.length - 1 && <span className={`absolute left-9 right-[-0.4rem] top-4 hidden h-px lg:block ${index < rank ? 'bg-[#6B1B2E]' : 'bg-[#e9e1dc]'}`} />}
                <span className={`relative z-10 grid h-9 w-9 place-items-center rounded-full border ${reached ? 'border-[#6B1B2E] bg-[#6B1B2E] text-white' : 'border-[#e7dfda] bg-white text-[#a99a92]'}`}><Icon className="h-4 w-4" /></span>
                <span className={`mt-2 text-xs font-medium ${reached ? 'text-[#6B1B2E]' : 'text-gray-400'}`}>{label}</span>
                {milestoneDate && <time className="mt-1 text-[10px] text-gray-500">{new Date(milestoneDate as string).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</time>}
              </li>;
            })}
          </ol>
        </section>

        <section className="border-t border-[#f0e8e3] px-5 py-6 sm:px-8" aria-label="Items in this order">
          <h2 className="mb-4 font-serif text-xl text-[#332621]">Items in your order</h2>
          <div className="divide-y divide-[#f0e8e3]">
            {order.items.map((item, index) => <div key={`${item.productId}-${index}`} className="flex gap-4 py-4 first:pt-0 last:pb-0">
              <img src={resolveImage(item.image, 240)} onError={fallbackBrokenImage} alt={item.name} loading="lazy" className="h-24 w-[72px] shrink-0 rounded-lg bg-[#f6f1ed] object-cover" />
              <div className="min-w-0 flex-1 self-center">
                <p className="text-sm font-medium leading-6 text-gray-900">{item.name}</p>
                <p className="mt-1 text-xs text-gray-500">Size {item.size} <span className="px-1.5 text-[#c6b6ad]">·</span> {item.color}</p>
                <p className="mt-1 text-xs text-gray-500">Quantity {item.quantity}</p>
              </div>
              <p className="shrink-0 self-center text-sm font-semibold text-[#332621]">₹{Number(item.lineTotal).toLocaleString('en-IN')}</p>
            </div>)}
          </div>
          <div className="mt-5 flex justify-between border-t border-[#f0e8e3] pt-4 text-sm"><span className="text-gray-500">Order total</span><strong className="text-[#332621]">₹{Number(order.total).toLocaleString('en-IN')}</strong></div>
        </section>
        {['pending', 'confirmed', 'packed'].includes(order.status) && <footer className="border-t border-[#f0e8e3] bg-[#fdfbf9] px-5 py-4 sm:px-8">
          <button onClick={() => void cancel()} className="min-h-11 rounded-lg border border-[#6B1B2E]/30 px-5 text-sm font-semibold text-[#6B1B2E] transition hover:bg-[#6B1B2E] hover:text-white">Cancel order</button>
        </footer>}
      </article>}
    </div>
  </AccountLayout>;
};

export const SavedAddressesPage: React.FC = () => {
  const [addresses, setAddresses] = useState<ShippingAddress[]>([]);
  const [error, setError] = useState('');
  useEffect(() => { checkoutApi.listAddresses().then(setAddresses).catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Addresses could not be loaded.')); }, []);
  return <AccountLayout title="Saved Addresses"><div className="mx-auto max-w-3xl space-y-3 pb-12">
    {error && <p role="alert" className="border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {!error && !addresses.length && <div className="border border-gray-200 bg-[#FAF8F5] p-10 text-center"><h2 className="font-serif text-xl">No saved addresses</h2><p className="mt-2 text-sm text-gray-500">An address can be saved the next time you check out.</p><Link to="/bag" className="mt-5 inline-block rounded-full bg-[#6B1D2F] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white">Go to bag</Link></div>}
    {addresses.map((address) => <article key={address._id} className="border border-gray-200 p-4"><div className="flex items-center justify-between"><p className="text-sm font-semibold text-gray-900">{address.fullName}</p><div className="flex gap-2">{address.isDefault && <span className="text-[10px] uppercase tracking-wider text-[#8c6b3e]">Default</span>}<span className="text-[10px] uppercase tracking-wider text-gray-500">{address.type}</span></div></div><p className="mt-2 text-sm text-gray-600">{address.addressLine1}{address.addressLine2 ? `, ${address.addressLine2}` : ''}{address.landmark ? `, ${address.landmark}` : ''}</p><p className="mt-1 text-sm text-gray-600">{address.city}, {address.state} {address.pincode}</p><p className="mt-1 text-xs text-gray-500">{address.mobile}</p></article>)}
  </div></AccountLayout>;
};
