import React, { FormEvent, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, Eye, EyeOff, LoaderCircle, LockKeyhole, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAuthModal } from '../context/AuthModalContext';
import { useCart } from '../context/CartContext';
import { API_BASE_URL } from '../services/apiConfig';

declare global { interface Window { google?: { accounts?: { id?: { initialize: (config: Record<string, unknown>) => void; renderButton: (element: HTMLElement, options: Record<string, unknown>) => void; cancel: () => void } } } } }

const GOOGLE_SCRIPT = 'https://accounts.google.com/gsi/client';
const validReturn = (value?: string | null) => value?.startsWith('/checkout/') && !value.startsWith('//') ? value : null;

export const AuthModal: React.FC = () => {
  const { isOpen, returnTo, resetToken, closeAuthModal } = useAuthModal();
  const { user, login, register, googleLogin, resetPassword } = useAuth();
  const { items, syncCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const dialogRef = useRef<HTMLDivElement>(null);
  const googleRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [forgot, setForgot] = useState(Boolean(resetToken));
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => { setForgot(Boolean(resetToken)); setError(''); setMessage(''); }, [resetToken]);

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => dialogRef.current?.querySelector<HTMLElement>('button, input')?.focus(), 20);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeAuthModal();
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusables = [...dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), a[href]')];
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { clearTimeout(timer); document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; previous?.focus(); };
  }, [isOpen, closeAuthModal]);

  useEffect(() => {
    if (!isOpen || forgot || !googleRef.current) return;
    let cancelled = false;
    const initialize = () => {
      const google = window.google?.accounts?.id;
      if (!google || cancelled || !googleRef.current) return;
      const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
      if (!clientId) { setError('Google sign-in is not configured yet.'); return; }
      google.initialize({ client_id: clientId, callback: async (response: { credential?: string }) => {
        if (!response.credential) return;
        setBusy(true); setError('');
        try {
          await googleLogin(response.credential);
          await finishAuth();
        } catch (cause) { setError(cause instanceof Error ? cause.message : 'Google sign-in failed. Please try again.'); }
        finally { setBusy(false); }
      }, auto_select: false, cancel_on_tap_outside: true });
      google.renderButton(googleRef.current, { type: 'standard', theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', width: Math.min(374, googleRef.current.clientWidth || 374), logo_alignment: 'left' });
    };
    if (window.google?.accounts?.id) initialize();
    else {
      let script = document.querySelector<HTMLScriptElement>(`script[src="${GOOGLE_SCRIPT}"]`);
      if (!script) { script = document.createElement('script'); script.src = GOOGLE_SCRIPT; script.async = true; script.defer = true; document.head.appendChild(script); }
      script.addEventListener('load', initialize);
      script.addEventListener('error', () => setError('Google sign-in could not load. Check your connection and try again.'));
    }
    return () => { cancelled = true; };
  }, [isOpen, forgot]);

  const finishAuth = async () => {
    await syncCart(items);
    const destination = validReturn(returnTo) || (location.pathname.startsWith('/checkout/') ? location.pathname : null);
    closeAuthModal();
    if (destination) navigate(destination === '/checkout/address' ? '/checkout/address' : destination, { replace: false });
  };

  const retryBagSync = async () => {
    setBusy(true); setError('');
    try { await finishAuth(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Your bag could not be synced. Please try again.'); }
    finally { setBusy(false); }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault(); setError(''); setMessage('');
    if (forgot && !resetToken) {
      setBusy(true);
      try {
        const response = await fetch(`${API_BASE_URL}/auth/password/forgot`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, credentials: 'include', body: JSON.stringify({ email }) });
        const result = await response.json();
        if (!response.ok) throw new Error(result?.error || 'We could not send a reset link. Please try again.');
        setMessage(result?.data?.message || 'If an account exists, a reset link will be sent.');
      } catch (cause) { setError(cause instanceof TypeError ? "Can't reach the server. Please try again." : cause instanceof Error ? cause.message : "Can't reach the server. Please try again."); }
      finally { setBusy(false); }
      return;
    }
    if (forgot && resetToken && password !== confirm) { setError('Your passwords do not match.'); return; }
    if (tab === 'register' && password !== confirm) { setError('Your passwords do not match.'); return; }
    if (tab === 'register' && !agreed) { setError('Please agree to the Terms & Privacy Policy to continue.'); return; }
    setBusy(true);
    try {
      if (tab === 'register') await register({ fullName: name, email, mobile: mobile.replace(/^\+91\s*/, ''), password });
      else if (forgot && resetToken) await resetPassword(resetToken, password);
      else await login(email, password);
      await finishAuth();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'We could not sign you in. Please try again.'); }
    finally { setBusy(false); }
  };

  if (!isOpen) return null;
  return createPortal(
    <div className="kyraa-auth-backdrop fixed inset-0 z-[300] flex items-center justify-center bg-[#1a1012]/55 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) closeAuthModal(); }}>
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="kyraa-auth-title" className={`kyraa-auth-card relative w-full ${tab === 'register' && !forgot ? 'auth-register max-w-[520px] p-6' : 'max-w-[440px] p-6 sm:p-8'} max-h-[92vh] overflow-y-auto rounded-[24px] bg-white shadow-[0_24px_80px_rgba(32,15,18,.28),0_4px_16px_rgba(32,15,18,.1)]`}>
        <div className="mx-auto mb-4 h-8 w-12 rounded-full bg-[#e7dfd4] sm:hidden" aria-hidden="true" />
        <button type="button" onClick={closeAuthModal} aria-label="Close sign in" className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#f7f4f0] text-gray-600 hover:bg-[#eee8e0]"><X size={17} /></button>
        <div className="text-center">
          <div className={`mx-auto flex items-center justify-center rounded-full border border-[#e3d5c2] bg-[#faf7f2] font-serif text-lg text-[#6B1D2F] ${tab === 'register' && !forgot ? 'mb-2 h-11 w-11' : 'mb-3 h-12 w-12'}`}>K</div>
          <h2 id="kyraa-auth-title" className={`font-serif text-[26px] text-[#35191f] ${tab === 'register' && !forgot ? 'leading-7' : ''}`}>Welcome to Kyraa</h2>
          <p className={`${tab === 'register' && !forgot ? 'mt-0.5' : 'mt-1'} text-sm text-gray-500`}>Sign in to continue{validReturn(returnTo) ? ' to checkout' : ''}</p>
        </div>
        {!forgot && <div className={`relative grid grid-cols-2 rounded-full bg-[#f3f0ed] p-1 ${tab === 'register' ? 'mt-3' : 'mt-6'}`} role="tablist" aria-label="Account access">
          <span className={`absolute inset-y-1 w-[calc(50%-4px)] rounded-full bg-[#6B1D2F] transition-transform duration-200 ${tab === 'register' ? 'translate-x-full' : 'translate-x-0'}`} />
          {(['login', 'register'] as const).map((value) => <button key={value} type="button" role="tab" aria-selected={tab === value} onClick={() => { setTab(value); setError(''); setMessage(''); }} className={`relative z-10 rounded-full py-2 text-xs font-semibold uppercase tracking-wider ${tab === value ? 'text-white' : 'text-gray-600'}`}>{value === 'login' ? 'Login' : 'Register'}</button>)}
        </div>}
        {forgot ? <form onSubmit={(event) => void submit(event)} className="mt-5 space-y-4"><button type="button" onClick={() => { setForgot(false); setMessage(''); setError(''); }} className="flex items-center gap-1 text-xs text-[#8c6b3e]"><ArrowLeft size={14} /> Back to login</button>{resetToken ? <><label className="block text-xs text-gray-700">New password<input required type="password" autoComplete="new-password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1.5 h-12 w-full rounded-[14px] border border-gray-300 px-3 text-sm outline-none focus:border-[#6B1D2F]" /></label><label className="block text-xs text-gray-700">Confirm new password<input required type="password" autoComplete="new-password" minLength={8} value={confirm} onChange={(event) => setConfirm(event.target.value)} className="mt-1.5 h-12 w-full rounded-[14px] border border-gray-300 px-3 text-sm outline-none focus:border-[#6B1D2F]" /></label></> : <label className="block text-xs text-gray-700">Email address<input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1.5 h-12 w-full rounded-[14px] border border-gray-300 px-3 text-sm outline-none focus:border-[#6B1D2F] focus:ring-2 focus:ring-[#6B1D2F]/15" /></label>}{error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">{error}</p>}{message && <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-800">{message}</p>}<button disabled={busy} className="w-full rounded-full bg-[#6B1D2F] py-3 text-xs font-semibold uppercase tracking-wider text-white disabled:opacity-60">{busy ? 'Please wait…' : resetToken ? 'Reset password' : 'Send reset link'}</button></form> : <>
          <div className={`${tab === 'register' ? 'mt-3' : 'mt-5'} flex justify-center`}><div ref={googleRef} className="min-h-10 w-full max-w-[374px]" /></div>
          <div className={`${tab === 'register' ? 'my-2' : 'my-4'} flex items-center gap-3 text-[11px] text-gray-400`}><span className="h-px flex-1 bg-gray-200" />or continue with email<span className="h-px flex-1 bg-gray-200" /></div>
          <form onSubmit={(event) => void submit(event)} className={tab === 'register' ? 'space-y-3 auth-register-form' : 'space-y-3'}>
            {tab === 'register' ? <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 sm:gap-y-2.5">
              <label className="block text-xs text-gray-700">Full name<input required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Full name" className="mt-1 h-11 w-full rounded-[14px] border border-gray-300 px-3 text-sm outline-none focus:border-[#6B1D2F] focus:ring-2 focus:ring-[#6B1D2F]/15" /></label>
              <label className="block text-xs text-gray-700">Mobile number<div className="mt-1 flex h-11 overflow-hidden rounded-[14px] border border-gray-300 focus-within:border-[#6B1D2F] focus-within:ring-2 focus-within:ring-[#6B1D2F]/15"><span className="flex items-center border-r bg-gray-50 px-3 text-sm text-gray-600">+91</span><input required type="tel" autoComplete="tel-national" value={mobile} onChange={(event) => setMobile(event.target.value)} placeholder="Mobile number" className="min-w-0 flex-1 px-3 text-sm outline-none" /></div></label>
              <label className="block text-xs text-gray-700 sm:col-span-2">Email address<input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email address" className="mt-1 h-11 w-full rounded-[14px] border border-gray-300 px-3 text-sm outline-none focus:border-[#6B1D2F] focus:ring-2 focus:ring-[#6B1D2F]/15" /></label>
              <div><label className="block text-xs text-gray-700">Password<div className="relative mt-1"><input required type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" className="h-11 w-full rounded-[14px] border border-gray-300 px-3 pr-11 text-sm outline-none focus:border-[#6B1D2F] focus:ring-2 focus:ring-[#6B1D2F]/15" /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3 text-gray-400">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label><div className="mt-1 flex h-[3px] gap-1" aria-label="Password strength">{[1, 2, 3, 4].map((step) => <span key={step} className={`flex-1 rounded ${password.length >= step * 3 ? password.length >= 10 ? 'bg-emerald-500' : 'bg-[#b08d57]' : 'bg-gray-200'}`} />)}</div></div>
              <label className="block text-xs text-gray-700">Confirm password<input required type="password" autoComplete="new-password" value={confirm} onChange={(event) => setConfirm(event.target.value)} placeholder="Confirm password" className="mt-1 h-11 w-full rounded-[14px] border border-gray-300 px-3 text-sm outline-none focus:border-[#6B1D2F] focus:ring-2 focus:ring-[#6B1D2F]/15" /></label>
            </div> : <>
              <label className="block text-xs text-gray-700">Email address<input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email address" className="mt-1 h-12 w-full rounded-[14px] border border-gray-300 px-3 text-sm outline-none focus:border-[#6B1D2F] focus:ring-2 focus:ring-[#6B1D2F]/15" /></label>
              <label className="block text-xs text-gray-700">Password<div className="relative mt-1"><input required type={showPassword ? 'text' : 'password'} autoComplete="current-password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" className="h-12 w-full rounded-[14px] border border-gray-300 px-3 pr-11 text-sm outline-none focus:border-[#6B1D2F] focus:ring-2 focus:ring-[#6B1D2F]/15" /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3.5 text-gray-400">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>
            </>}
            {tab === 'register' && <div className="auth-register-footer"><label className="flex items-center gap-2 text-xs leading-5 text-gray-600"><input type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} className="accent-[#6B1D2F]" /><span>I agree to the <a href="/terms" className="text-[#8c6b3e] underline">Terms</a> &amp; <a href="/privacy" className="text-[#8c6b3e] underline">Privacy Policy</a></span></label></div>}
            {tab === 'login' && <div className="text-right"><button type="button" onClick={() => { setForgot(true); setError(''); setMessage(''); }} className="text-xs text-[#8c6b3e] hover:underline">Forgot password?</button></div>}
            {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">{error}</p>}{message && <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-800">{message}</p>}
            {user && error && <button type="button" onClick={() => void retryBagSync()} disabled={busy} className="w-full rounded-full border border-[#6B1D2F] py-3 text-xs font-semibold uppercase tracking-wider text-[#6B1D2F] disabled:opacity-60">Retry bag sync and continue</button>}
            <button type="submit" disabled={busy} className={`flex w-full items-center justify-center gap-2 rounded-full bg-[#6B1D2F] text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#521422] disabled:opacity-60 ${tab === 'register' ? 'h-11' : 'h-12'}`}>{busy ? <><LoaderCircle size={16} className="animate-spin" />Please wait</> : tab === 'login' ? 'Login & Continue' : 'Create Account & Continue'}</button>
          </form>
        </>}
        <p className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-gray-500"><LockKeyhole size={12} className="text-[#8c6b3e]" /> Secure &amp; encrypted <span className="mx-1">·</span> Terms &amp; Privacy</p>
      </section>
      <style>{`@keyframes kyraaAuthIn{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:scale(1)}}.kyraa-auth-card{animation:kyraaAuthIn 200ms ease-out both;scrollbar-width:none;-ms-overflow-style:none}.kyraa-auth-card::-webkit-scrollbar{display:none}.kyraa-auth-card.auth-register{overflow-y:hidden}.auth-register-form{row-gap:10px}.auth-register-footer{margin-top:2px}.auth-register-footer+button{margin-top:8px}@media(max-width:639px){.kyraa-auth-backdrop{align-items:flex-end;padding:0}.kyraa-auth-card{border-radius:28px 28px 0 0;animation:kyraaSheetIn 220ms ease-out both}.kyraa-auth-card.auth-register{overflow-y:auto}.kyraa-auth-card.auth-register .auth-register-form>div:first-child{grid-template-columns:minmax(0,1fr);row-gap:10px}.kyraa-auth-card.auth-register .auth-register-form>div:first-child>*{grid-column:auto}}@media(max-height:699px){.kyraa-auth-card.auth-register{overflow-y:auto}.kyraa-auth-card.auth-register{padding:18px}.kyraa-auth-card.auth-register .auth-register-form>div:first-child{row-gap:7px}.kyraa-auth-card.auth-register .auth-register-form{row-gap:7px}.kyraa-auth-card.auth-register .auth-register-form>div:first-child input{height:40px}}@keyframes kyraaSheetIn{from{opacity:.7;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}@media(prefers-reduced-motion:reduce){.kyraa-auth-card{animation:none!important}}`}</style>
    </div>, document.body
  );
};
