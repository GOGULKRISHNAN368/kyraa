import { resolveImage } from '../utils/resolveImage';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TopStrip } from '../components/TopStrip';
import { HeaderDesktop } from '../components/HeaderDesktop';
import { HeaderMobile } from '../components/HeaderMobile';
import { Footer } from '../components/Footer';
import { checkoutApi, CommerceOrder, ShippingAddress } from '../services/checkoutService';

const AccountLayout: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => <><TopStrip /><HeaderDesktop /><HeaderMobile /><main className="min-h-[55vh] bg-white py-6 sm:py-10"><div className="wrapperContainer"><div className="mx-auto max-w-6xl"><h1 className="mb-6 font-serif text-2xl text-gray-950 sm:text-3xl">{title}</h1>{children}</div></div></main><Footer /></>;

export const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<CommerceOrder[]>([]);
  const [error, setError] = useState('');
  useEffect(() => { checkoutApi.listOrders().then(setOrders).catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Orders could not be loaded.')); }, []);
  return <AccountLayout title="My Orders"><div className="mx-auto max-w-3xl space-y-4 pb-12">
    {error && <p role="alert" className="border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {!error && !orders.length && <div className="border border-gray-200 bg-[#FAF8F5] p-10 text-center"><h2 className="font-serif text-xl">No orders yet</h2><p className="mt-2 text-sm text-gray-500">Your Kyraa orders will appear here.</p><Link to="/collection/women/lehengas" className="mt-5 inline-block rounded-full bg-[#6B1D2F] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white">Explore collection</Link></div>}
    {orders.map((order) => <article key={order._id} className="border border-gray-200 bg-white p-4 sm:p-5"><div className="flex flex-wrap justify-between gap-2 border-b border-gray-100 pb-3"><div><p className="text-xs text-gray-500">Order placed {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN') : ''}</p><p className="mt-1 text-xs font-semibold text-gray-800">#{order._id}</p></div><span className="rounded-full bg-[#f7f2eb] px-3 py-1 text-[11px] capitalize text-[#6B1D2F]">{order.status}</span></div><div className="mt-3 flex gap-3"><img src={resolveImage(order.items[0]?.image)} alt="" className="h-20 w-16 bg-gray-100 object-cover" /><div className="flex-1"><p className="text-sm font-medium text-gray-900">{order.items[0]?.name || 'Kyraa order'}{order.items.length > 1 ? ` and ${order.items.length - 1} more` : ''}</p><p className="mt-1 text-xs text-gray-500">{order.items.reduce((sum, item) => sum + item.quantity, 0)} item(s) · ₹{order.total.toLocaleString('en-IN')}</p><p className="mt-1 text-xs text-gray-500">Delivery to {order.addressSnapshot.city}, {order.addressSnapshot.state}</p></div></div></article>)}
  </div></AccountLayout>;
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
