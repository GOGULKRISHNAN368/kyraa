import React, { useCallback, useEffect, useState } from 'react';
import { adminFetch, API_BASE_URL } from '../services/adminApi';
import { resolveImage } from '../services/resolveImage';
import orderStatuses from '../../../shared/orderStatuses.json';

type Order = {
  _id: string; status: string; total: number; subtotal: number; discountAmount?: number; couponCode?: string;
  createdAt: string; expectedDelivery?: string; estimatedDelivery?: string; trackingId?: string; paymentMethod: string; paymentStatus: string;
  user?: { fullName?: string; email?: string; mobile?: string }; addressSnapshot?: Record<string, string>;
  items: Array<{ name: string; quantity: number; size: string; color: string; image?: string }>;
  milestones?: Record<string, string | null>; cancelledBy?: string; cancelReason?: string;
  cancelledAt?: string | null;
  confirmationEmailSent?: boolean; emailStatus?: 'not_sent' | 'sent' | 'failed'; emailError?: string; emailAttempts?: number; emailSentAt?: string | null;
};
type Props = { mode?: 'active' | 'completed' | 'cancelled' };
const statuses = orderStatuses.values;
const statusLabels = orderStatuses.labels as Record<string, string>;
const canonicalStatus = (status: string) => status === 'paid' ? 'confirmed' : status === 'processing' ? 'packed' : status.trim().toLowerCase().replace(/\s+/g, '_');
const milestoneKeys = ['placed', 'paymentVerified', 'packed', 'shipped', 'outForDelivery', 'delivered'];
const labels: Record<string, string> = { placed: 'Order Placed', paymentVerified: 'Payment Verified', packed: 'Packed', shipped: 'Shipped', outForDelivery: 'Out for Delivery', delivered: 'Delivered' };
const localDate = (value?: string | null) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
  const part = (type: string) => parts.find(entry => entry.type === type)?.value || '';
  return `${part('year')}-${part('month')}-${part('day')}`;
};
const placedDate = (value: string) => new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }).format(new Date(value));

export const OrdersPage: React.FC<Props> = ({ mode = 'active' }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [method, setMethod] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [edit, setEdit] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [notice, setNotice] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      if (q) params.set('q', q);
      if (method) params.set('paymentMethod', method);
      if (mode === 'completed') params.set('status', 'delivered');
      else if (mode === 'cancelled') params.set('status', 'cancelled');
      else if (status) params.set('status', status);
      const response = await adminFetch(`${API_BASE_URL}/admin/orders?${params}`);
      const json = await response.json();
      if (!response.ok) throw new Error(`${response.status} ${json.message || json.error || 'Orders could not be loaded.'}`);
      setOrders(json.data || []); setTotal(json.total || 0); setError('');
    } catch (cause) {
      setError(cause instanceof Error && cause.message === 'Failed to fetch' ? 'Cannot reach the server on port 5000.' : cause instanceof Error ? cause.message : 'Orders could not be loaded.');
    }
  }, [page, q, status, method, mode]);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 30000);
    const focus = () => void load();
    window.addEventListener('focus', focus);
    return () => { clearInterval(timer); window.removeEventListener('focus', focus); };
  }, [load]);

  const save = async (order: Order) => {
    const fields = edit[order._id] || {};
    setSaving(current => ({ ...current, [order._id]: true }));
    setNotice(current => ({ ...current, [order._id]: '' }));
    try {
      const response = await adminFetch(`${API_BASE_URL}/admin/orders/${order._id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(fields) });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || 'Order update failed.');
      setEdit(current => ({ ...current, [order._id]: {} }));
      setOrders(current => current.map(item => item._id === order._id ? json.data : item));
      setNotice(current => ({ ...current, [order._id]: 'Order updates saved.' }));
      await load();
    } catch (cause) {
      setNotice(current => ({ ...current, [order._id]: cause instanceof Error ? cause.message : 'Order update failed.' }));
    } finally {
      setSaving(current => ({ ...current, [order._id]: false }));
    }
  };

  const resendEmail = async (order: Order) => {
    setSaving(current => ({ ...current, [order._id]: true }));
    setNotice(current => ({ ...current, [order._id]: '' }));
    try {
      const response = await adminFetch(`${API_BASE_URL}/admin/orders/${order._id}/resend-email`, { method: 'POST' });
      const json = await response.json();
      if (json.data) setOrders(current => current.map(item => item._id === order._id ? { ...item, ...json.data } : item));
      if (!response.ok || !json.success) throw new Error(json.error || 'Email could not be sent.');
      setNotice(current => ({ ...current, [order._id]: 'Confirmation email sent.' }));
    } catch (cause) {
      setNotice(current => ({ ...current, [order._id]: cause instanceof Error ? cause.message : 'Email could not be sent.' }));
    } finally {
      setSaving(current => ({ ...current, [order._id]: false }));
    }
  };

  const title = mode === 'completed' ? 'Completed Orders' : mode === 'cancelled' ? 'Cancelled Orders' : 'Orders';
  return <section className="p-3 sm:p-4 lg:p-5">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <div><h1 className="text-lg font-semibold">{title}</h1><p className="mt-0.5 text-xs text-gray-500">{total} order(s), newest first. Refreshes every 30 seconds.</p></div>
      <button onClick={() => void load()} className="min-h-9 rounded-lg border border-gray-300 bg-white px-3 text-xs">Refresh</button>
    </div>
    <div className="mb-3 grid gap-2 sm:grid-cols-3">
      <input value={q} onChange={event => { setQ(event.target.value); setPage(1); }} placeholder="Search order ID, email or phone" className="h-9 min-h-9 min-w-0 rounded-lg border border-gray-300 bg-white px-3 text-xs" />
      {mode === 'active' && <select value={status} onChange={event => setStatus(event.target.value)} className="h-9 min-h-9 min-w-0 rounded-lg border border-gray-300 bg-white px-3 text-xs"><option value="">All active statuses</option>{statuses.filter(value => value !== 'delivered' && value !== 'cancelled').map(value => <option key={value} value={value}>{statusLabels[value]}</option>)}</select>}
      <select value={method} onChange={event => setMethod(event.target.value)} className="h-9 min-h-9 min-w-0 rounded-lg border border-gray-300 bg-white px-3 text-xs"><option value="">All payment methods</option><option value="cod">COD</option><option value="cashfree">Cashfree</option><option value="razorpay">Razorpay (legacy)</option></select>
    </div>
    {error && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-2.5 text-xs text-red-700">{error}<button onClick={() => void load()} className="ml-3 underline">Retry</button></p>}

    <div className="space-y-3">
      {orders.map(order => {
        const draft = edit[order._id] || {};
        const milestones = { ...(order.milestones || {}), ...(draft.milestones || {}) };
        return <article key={order._id} className="rounded-xl border border-gray-200 bg-white p-3 shadow-xs sm:p-3.5">
          <header className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5 border-b border-gray-100 pb-2.5">
            <div className="min-w-0"><p className={`text-sm font-semibold ${mode === 'cancelled' ? 'line-through decoration-rose-600 decoration-2' : ''}`}>Order #{order._id.slice(-8)}</p><p className="mt-0.5 truncate text-xs text-gray-600">{order.user?.email || 'Customer'}{order.user?.mobile ? ` · ${order.user.mobile}` : ''}</p><p className="mt-0.5 text-[11px] text-gray-500">Placed {placedDate(order.createdAt)}</p>{mode === 'completed' && <p className="mt-0.5 text-[11px] font-medium text-emerald-700">Delivered {milestones.delivered ? new Date(milestones.delivered).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : ''}</p>}</div>
            <div className="ml-auto text-right"><p className="text-base font-semibold text-[#6B1D2F]">₹{Number(order.total).toLocaleString('en-IN')}</p><p className={`text-[11px] capitalize ${mode === 'cancelled' ? 'font-semibold text-rose-700' : 'text-gray-500'}`}>{mode === 'cancelled' ? 'Cancelled' : statusLabels[canonicalStatus(order.status)] || order.status} · {order.paymentMethod === 'razorpay' ? 'Razorpay (legacy)' : order.paymentMethod} · {order.paymentStatus}</p></div>
          </header>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
            <span className="text-gray-500">Confirmation email: <strong className={order.emailStatus === 'sent' ? 'text-emerald-700' : order.emailStatus === 'failed' ? 'text-rose-700' : 'text-gray-700'}>{order.emailStatus || (order.confirmationEmailSent ? 'sent' : 'not sent')}</strong>{Number.isFinite(order.emailAttempts) ? ` · ${order.emailAttempts} attempt${order.emailAttempts === 1 ? '' : 's'}` : ''}</span>
            {order.emailError && <span className="text-rose-700">{order.emailError}</span>}
            {!order.confirmationEmailSent && order.emailStatus !== 'sent' && (order.emailStatus === 'failed' || ['paid', 'confirmed'].includes(order.status)) && <button disabled={Boolean(saving[order._id])} onClick={() => void resendEmail(order)} className="min-h-7 rounded-md border border-[#6B1D2F] px-2.5 font-semibold text-[#6B1D2F] disabled:opacity-60">{saving[order._id] ? 'Sending…' : 'Resend email'}</button>}
          </div>

          <div className="grid gap-2.5 py-2.5 md:grid-cols-2">
            <div className="grid gap-2 sm:grid-cols-3 md:grid-cols-1 xl:grid-cols-3">
              {mode === 'cancelled' ? <div className="text-[11px] font-medium text-gray-500">Status<span className="mt-1 flex h-9 items-center rounded-lg border border-gray-200 bg-gray-100 px-2.5 text-xs font-semibold text-rose-700">Cancelled</span></div> : <label className="text-[11px] font-medium text-gray-500">Update Status<select value={draft.status ?? (statuses.includes(order.status) ? order.status : canonicalStatus(order.status))} onChange={event => setEdit({ ...edit, [order._id]: { ...draft, status: event.target.value } })} className="mt-1 h-9 min-h-9 w-full rounded-lg border border-gray-300 bg-white px-2.5 text-xs">{statuses.map(value => <option key={value} value={value}>{statusLabels[value]}</option>)}</select></label>}
              {mode === 'cancelled' ? <div className="text-[11px] font-medium text-gray-500">Expected Delivery<span className="mt-1 flex h-9 items-center rounded-lg border border-gray-200 bg-gray-100 px-2.5 text-xs text-gray-700">{localDate(order.expectedDelivery || order.estimatedDelivery) || '—'}</span></div> : <label className="text-[11px] font-medium text-gray-500">Expected Delivery<input type="date" value={localDate(draft.expectedDelivery ?? order.expectedDelivery ?? order.estimatedDelivery)} onChange={event => setEdit({ ...edit, [order._id]: { ...draft, expectedDelivery: event.target.value } })} className="mt-1 h-9 min-h-9 w-full rounded-lg border border-gray-300 px-2.5 text-xs" /></label>}
              {mode === 'cancelled' ? <div className="text-[11px] font-medium text-gray-500">Tracking ID<span className="mt-1 flex h-9 items-center rounded-lg border border-gray-200 bg-gray-100 px-2.5 text-xs text-gray-700">{order.trackingId || '—'}</span></div> : <label className="text-[11px] font-medium text-gray-500">Tracking ID<input value={draft.trackingId ?? order.trackingId ?? ''} onChange={event => setEdit({ ...edit, [order._id]: { ...draft, trackingId: event.target.value } })} className="mt-1 h-9 min-h-9 w-full rounded-lg border border-gray-300 px-2.5 text-xs" /></label>}
            </div>
            <div className="rounded-lg bg-gray-50 px-3 py-2 text-xs"><p className="mb-0.5 font-semibold">Delivery Address</p><p>{order.addressSnapshot?.fullName}{order.addressSnapshot?.mobile ? ` · ${order.addressSnapshot.mobile}` : ''}</p><p>{[order.addressSnapshot?.addressLine1, order.addressSnapshot?.addressLine2, order.addressSnapshot?.city, order.addressSnapshot?.state, order.addressSnapshot?.pincode].filter(Boolean).join(', ')}</p>{mode === 'cancelled' && <p className="mt-1 text-[11px] text-rose-700">Cancelled by {order.cancelledBy || 'unknown'}: {order.cancelReason || 'No reason provided'}</p>}</div>
          </div>

          <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 sm:grid-cols-3">
            {milestoneKeys.map(key => <label key={key} className="min-w-0 text-[10px] text-gray-500">{labels[key]}{mode === 'cancelled' ? <span className="mt-0.5 flex h-8 items-center rounded-lg border border-gray-200 bg-gray-100 px-2 text-[11px] text-gray-700">{localDate(milestones[key]) || '—'}</span> : <input type="date" value={localDate(milestones[key])} onChange={event => setEdit({ ...edit, [order._id]: { ...draft, milestones: { ...milestones, [key]: event.target.value || null } } })} className="mt-0.5 h-8 min-h-8 w-full rounded-lg border border-gray-300 px-2 text-[11px]" />}</label>)}
          </div>

          <div className="mt-2 divide-y divide-gray-100 border-y border-gray-100">
            {order.items.map((item, index) => <div key={index} className="flex items-center gap-2 py-1.5"><img src={resolveImage(item.image)} alt={item.name} className="h-10 w-8 shrink-0 rounded object-cover" /><p className="min-w-0 flex-1 text-xs">{item.quantity} × {item.name}<span className="block truncate text-[10px] text-gray-500">{item.size} · {item.color}</span></p></div>)}
          </div>
          {mode === 'cancelled' ? <p className="mt-2 text-[11px] text-rose-700">Cancelled by {order.cancelledBy || 'unknown'}{order.cancelledAt ? ` on ${placedDate(order.cancelledAt)}` : ''}{order.cancelReason ? ` · ${order.cancelReason}` : ''}</p> : <div className="mt-2.5 flex flex-wrap items-center gap-3"><button disabled={Boolean(saving[order._id])} onClick={() => void save(order)} className="min-h-9 rounded-lg bg-[#6B1D2F] px-4 text-xs font-semibold text-white disabled:opacity-60">{saving[order._id] ? 'Saving…' : 'Save Order Updates'}</button>{Object.keys(draft).length > 0 && <span className="text-[11px] text-amber-700">Unsaved changes</span>}{notice[order._id] && <span role="status" className={`text-[11px] ${notice[order._id] === 'Order updates saved.' ? 'text-emerald-700' : 'text-rose-700'}`}>{notice[order._id]}</span>}</div>}
        </article>;
      })}
    </div>
    {!orders.length && !error && <p className="rounded-xl border border-dashed border-gray-300 bg-white p-6 text-center text-sm text-gray-500">No orders found.</p>}
    <div className="mt-4 flex items-center justify-center gap-3"><button disabled={page <= 1} onClick={() => setPage(page - 1)} className="min-h-9 rounded-lg border px-3 text-xs disabled:opacity-40">Previous</button><span className="text-xs">Page {page} · {total}</span><button disabled={page * 20 >= total} onClick={() => setPage(page + 1)} className="min-h-9 rounded-lg border px-3 text-xs disabled:opacity-40">Next</button></div>
  </section>;
};
