import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { adminFetch, API_BASE_URL } from '../services/adminApi';

type Coupon = { _id: string; code: string; type: 'percentage' | 'flat'; value: number; maxDiscount?: number | null; minPurchase: number; expiresAt: string; usageLimit: number; usedCount: number; applicableProducts: Array<string | { _id: string; name: string }>; isActive: boolean; isFeatured?: boolean };
type Product = { _id: string; name: string };
type FormState = { code: string; type: 'percentage' | 'flat'; value: string; maxDiscount: string; minPurchase: string; expiresAt: string; usageLimit: string; applicableProducts: string[]; isActive: boolean; isFeatured: boolean };
const blank = (): FormState => ({ code: '', type: 'percentage', value: '', maxDiscount: '', minPurchase: '0', expiresAt: '', usageLimit: '0', applicableProducts: [], isActive: true, isFeatured: false });
const statusLabel = (c: Coupon) => !c.isActive ? 'INACTIVE' : new Date(c.expiresAt).getTime() < Date.now() ? 'EXPIRED' : c.usageLimit > 0 && c.usedCount >= c.usageLimit ? 'USED UP' : 'ACTIVE';
const errorMessage = (status: number, json: any) => `${status} ${json?.message || json?.error || 'The server could not complete the request.'}`;

export const CouponsPage: React.FC = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]); const [products, setProducts] = useState<Product[]>([]); const [form, setForm] = useState<FormState>(blank());
  const [editing, setEditing] = useState(''); const [search, setSearch] = useState(''); const [productSearch, setProductSearch] = useState(''); const [error, setError] = useState(''); const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false); const [loadBusy, setLoadBusy] = useState(false);
  const load = useCallback(async () => {
    setLoadBusy(true);
    try {
      const [c, p] = await Promise.all([adminFetch(`${API_BASE_URL}/admin/coupons`), adminFetch(`${API_BASE_URL}/products/admin?limit=500`)]);
      const [cj, pj] = await Promise.all([c.json(), p.json()]);
      if (!c.ok) throw new Error(errorMessage(c.status, cj));
      if (!p.ok) throw new Error(errorMessage(p.status, pj));
      setCoupons(cj.data || []); setProducts(pj.data || []); setError('');
    } catch (cause) { setError(cause instanceof Error && cause.message === 'Failed to fetch' ? 'Cannot reach the server on port 5000.' : cause instanceof Error ? cause.message : 'Coupons could not be loaded.'); }
    finally { setLoadBusy(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  const filtered = useMemo(() => coupons.filter(c => c.code.toLowerCase().includes(search.toLowerCase())), [coupons, search]);
  const visibleProducts = products.filter(p => p.name.toLowerCase().includes(productSearch.toLowerCase()));
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm(old => ({ ...old, [key]: value }));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setBusy(true); setError(''); setFieldErrors({});
    try {
      const payload = { ...form, code: form.code.toUpperCase(), value: Number(form.value), maxDiscount: form.maxDiscount === '' ? null : Number(form.maxDiscount), minPurchase: Number(form.minPurchase), usageLimit: Number(form.usageLimit) };
      const response = await adminFetch(`${API_BASE_URL}/admin/coupons${editing ? `/${editing}` : ''}`, { method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const json = await response.json();
      if (!response.ok) { if (json.field) setFieldErrors({ [json.field]: json.message || json.error }); throw new Error(errorMessage(response.status, json)); }
      setForm(blank()); setEditing(''); setProductSearch(''); await load();
    } catch (cause) { setError(cause instanceof Error && cause.message === 'Failed to fetch' ? 'Cannot reach the server on port 5000.' : cause instanceof Error ? cause.message : 'Coupon save failed.'); }
    finally { setBusy(false); }
  };
  const edit = (coupon: Coupon) => { setEditing(coupon._id); setForm({ ...coupon, expiresAt: new Date(coupon.expiresAt).toISOString().slice(0, 10), maxDiscount: coupon.maxDiscount == null ? '' : String(coupon.maxDiscount), minPurchase: String(coupon.minPurchase), value: String(coupon.value), usageLimit: String(coupon.usageLimit), applicableProducts: coupon.applicableProducts.map(p => typeof p === 'string' ? p : p._id), isFeatured: Boolean(coupon.isFeatured) }); setFieldErrors({}); };
  const deactivate = async (coupon: Coupon) => { if (!window.confirm(`Deactivate coupon ${coupon.code}?`)) return; try { const response = await adminFetch(`${API_BASE_URL}/admin/coupons/${coupon._id}`, { method: 'DELETE' }); const json = await response.json(); if (!response.ok) throw new Error(errorMessage(response.status, json)); await load(); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Coupon could not be deactivated.'); } };
  const toggleProduct = (id: string, checked: boolean) => set('applicableProducts', checked ? [...new Set([...form.applicableProducts, id])] : form.applicableProducts.filter(x => x !== id));
  const fieldError = (key: string) => fieldErrors[key] ? <span className="mt-1 block text-xs text-rose-700">{fieldErrors[key]}</span> : null;

  return <section className="p-4 sm:p-6 lg:p-8"><h1 className="text-xl font-semibold">Coupons</h1><p className="mb-5 mt-1 text-sm text-gray-500">Create checkout offers and control their eligibility.</p>
    {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <form onSubmit={submit} className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-xs sm:p-6"><h2 className="mb-4 font-semibold">{editing ? 'Edit Coupon' : 'Create New Coupon'}</h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <label className="text-xs text-gray-500">Coupon Code<input required value={form.code} onChange={e => set('code', e.target.value.toUpperCase())} className="mt-1 min-h-11 w-full rounded-lg border px-3 text-sm"/>{fieldError('code')}</label>
        <label className="text-xs text-gray-500">Expiry Date<input required type="date" value={form.expiresAt} onChange={e => set('expiresAt', e.target.value)} className="mt-1 min-h-11 w-full rounded-lg border px-3 text-sm"/>{fieldError('expiresAt')}</label>
        <label className="text-xs text-gray-500">Discount Type<select value={form.type} onChange={e => set('type', e.target.value as FormState['type'])} className="mt-1 min-h-11 w-full rounded-lg border px-3 text-sm"><option value="percentage">Percentage</option><option value="flat">Flat amount</option></select>{fieldError('type')}</label>
        <label className="text-xs text-gray-500">Discount Value<input required type="number" min="0.01" step="0.01" value={form.value} onChange={e => set('value', e.target.value)} className="mt-1 min-h-11 w-full rounded-lg border px-3 text-sm"/>{fieldError('value')}</label>
        <label className="text-xs text-gray-500">Max Discount Cap<input type="number" min="0" value={form.maxDiscount} onChange={e => set('maxDiscount', e.target.value)} className="mt-1 min-h-11 w-full rounded-lg border px-3 text-sm"/></label>
        <label className="text-xs text-gray-500">Minimum Purchase<input type="number" min="0" value={form.minPurchase} onChange={e => set('minPurchase', e.target.value)} className="mt-1 min-h-11 w-full rounded-lg border px-3 text-sm"/></label>
        <label className="text-xs text-gray-500">Total Usage Limit (0 = unlimited)<input type="number" min="0" value={form.usageLimit} onChange={e => set('usageLimit', e.target.value)} className="mt-1 min-h-11 w-full rounded-lg border px-3 text-sm"/></label>
        <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={e => set('isActive', e.target.checked)}/>Active</label>
        <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={form.isFeatured} onChange={e => set('isFeatured', e.target.checked)}/>Show on homepage tab</label>
      </div>
      <label className="mt-3 block text-xs text-gray-500">Applicable Products (leave empty for all)<input value={productSearch} onChange={e => setProductSearch(e.target.value)} placeholder="Search products" className="mt-1 min-h-11 w-full rounded-lg border px-3 text-sm"/>{fieldError('applicableProducts')}</label>
      <div className="mt-2 flex flex-wrap items-center gap-2"><button type="button" onClick={() => set('applicableProducts', [...new Set([...form.applicableProducts, ...visibleProducts.map(p => p._id)])])} className="min-h-10 rounded-lg border px-3 text-xs">Select all shown</button><button type="button" onClick={() => set('applicableProducts', [])} className="min-h-10 rounded-lg border px-3 text-xs">Clear</button><span className="text-xs text-gray-500">{form.applicableProducts.length} selected</span></div>
      {form.applicableProducts.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{form.applicableProducts.map(id => { const product = products.find(p => p._id === id); return <button type="button" key={id} onClick={() => toggleProduct(id, false)} className="min-h-8 rounded-full bg-[#f5eee8] px-3 text-xs text-[#6B1D2F]">{product?.name || 'Product'} ×</button>; })}</div>}
      <div className="mt-2 max-h-48 overflow-auto rounded-lg border p-2">{visibleProducts.map(product => <label key={product._id} className="flex min-h-10 items-center gap-2 border-b border-gray-100 px-1 text-sm last:border-0"><input type="checkbox" checked={form.applicableProducts.includes(product._id)} onChange={e => toggleProduct(product._id, e.target.checked)}/>{product.name}</label>)}{!visibleProducts.length && <p className="p-3 text-sm text-gray-500">No matching products.</p>}</div>
      <div className="mt-4 flex flex-wrap gap-2"><button disabled={busy} className="min-h-11 rounded-lg bg-[#6B1D2F] px-5 text-sm font-semibold text-white">{busy ? 'Saving…' : editing ? 'Save Coupon' : 'Create Coupon'}</button>{editing && <button type="button" onClick={() => { setEditing(''); setForm(blank()); setFieldErrors({}); }} className="min-h-11 rounded-lg border px-5 text-sm">Cancel</button>}</div>
    </form>
    <div className="mb-3 flex gap-2"><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search coupon code" className="min-h-11 w-full rounded-lg border bg-white px-3 text-sm sm:max-w-sm"/><button onClick={() => void load()} disabled={loadBusy} className="min-h-11 rounded-lg border bg-white px-4 text-sm">{loadBusy ? 'Loading…' : 'Refresh'}</button></div>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{filtered.map(coupon => <article key={coupon._id} className="rounded-xl border border-gray-200 bg-white p-4"><div className="flex items-center justify-between gap-2"><h3 className="font-semibold tracking-wide">{coupon.code}</h3><div className="flex gap-1"><span className="rounded-full bg-gray-100 px-2 py-1 text-[10px] font-bold text-gray-600">{statusLabel(coupon)}</span>{coupon.isFeatured && <span className="rounded-full bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-800">On homepage</span>}</div></div><p className="mt-2 text-sm">{coupon.type === 'percentage' ? `${coupon.value}% off${coupon.maxDiscount ? ` up to ₹${coupon.maxDiscount}` : ''}` : `₹${coupon.value} off`}</p><p className="mt-1 text-xs text-gray-500">Valid until {new Date(coupon.expiresAt).toLocaleDateString()} · Used {coupon.usedCount}/{coupon.usageLimit || '∞'}</p><p className="mt-1 text-xs text-gray-500">Minimum ₹{coupon.minPurchase} · {coupon.applicableProducts.length ? `${coupon.applicableProducts.length} selected products` : 'All products'}</p><div className="mt-4 flex gap-2"><button onClick={() => edit(coupon)} className="min-h-10 rounded-lg border px-4 text-xs">Edit</button><button onClick={() => void deactivate(coupon)} className="min-h-10 rounded-lg border border-rose-200 px-4 text-xs text-rose-700">Deactivate</button></div></article>)}</div>
    {!filtered.length && <p className="mt-4 rounded-xl border border-dashed bg-white p-8 text-center text-sm text-gray-500">{loadBusy ? 'Loading coupons…' : 'No coupons found.'}</p>}
  </section>;
};
