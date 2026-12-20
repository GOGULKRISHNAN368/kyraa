import React, { FormEvent, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, Eye, EyeOff, LoaderCircle, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAuthModal } from '../context/AuthModalContext';
import { useCart } from '../context/CartContext';
import { API_BASE_URL } from '../services/apiConfig';

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: Record<string, unknown>) => void;
          cancel: () => void;
          prompt: () => void;
        };
      };
    };
  }
}

const GOOGLE_SCRIPT = 'https://accounts.google.com/gsi/client';
const validReturn = (value?: string | null) => value?.startsWith('/checkout/') && !value.startsWith('//') ? value : null;

export const AuthModal: React.FC = () => {
  const { isOpen, returnTo, resetToken, closeAuthModal } = useAuthModal();
  const { user, login, register, googleLogin, resetPassword } = useAuth();
  const { items, syncCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const dialogRef = useRef<HTMLDivElement>(null);
  const googleRef = useRef<HTMLButtonElement>(null);
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [forgot, setForgot] = useState(Boolean(resetToken));
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    setForgot(Boolean(resetToken));
    setError('');
    setMessage('');
  }, [resetToken]);

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => dialogRef.current?.querySelector<HTMLElement>('button, input')?.focus(), 20);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeAuthModal();
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusables = [...dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')];
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      previous?.focus();
    };
  }, [isOpen, closeAuthModal]);

  useEffect(() => {
    if (!isOpen || forgot || !googleRef.current) return;
    let cancelled = false;
    const initialize = () => {
      const google = window.google?.accounts?.id;
      if (!google || cancelled || !googleRef.current) return;
      const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
      if (!clientId) { setError('Google sign-in is not configured yet.'); return; }
      google.initialize({
        client_id: clientId,
        callback: async (response: { credential?: string }) => {
          if (!response.credential) return;
          setBusy(true);
          setError('');
          try {
            await googleLogin(response.credential);
            await finishAuth();
          } catch (cause) {
            setError(cause instanceof Error ? cause.message : 'Google sign-in failed. Please try again.');
          } finally {
            setBusy(false);
          }
        },
        auto_select: false,
        cancel_on_tap_outside: true
      });
    };
    if (window.google?.accounts?.id) initialize();
    else {
      let script = document.querySelector<HTMLScriptElement>(`script[src="${GOOGLE_SCRIPT}"]`);
      if (!script) {
        script = document.createElement('script');
        script.src = GOOGLE_SCRIPT;
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
      script.addEventListener('load', initialize);
      script.addEventListener('error', () => setError('Google sign-in could not load. Check your connection and try again.'));
    }
    return () => { cancelled = true; };
  }, [isOpen, forgot]);

  const finishAuth = async () => {
    await syncCart(items);
    const destination = validReturn(returnTo) || (location.pathname.startsWith('/checkout/') ? location.pathname : null);
    closeAuthModal();
    if (destination) navigate(destination, { replace: false });
  };

  const retryBagSync = async () => {
    setBusy(true);
    setError('');
    try { await finishAuth(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Your bag could not be synced. Please try again.'); }
    finally { setBusy(false); }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (forgot && !resetToken) {
      setBusy(true);
      try {
        const response = await fetch(`${API_BASE_URL}/auth/password/forgot`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ email })
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result?.error || 'We could not send a reset link. Please try again.');
        setMessage(result?.data?.message || 'If an account exists, a reset link will be sent.');
      } catch (cause) {
        setError(cause instanceof TypeError ? "Can't reach the server. Please try again." : cause instanceof Error ? cause.message : "Can't reach the server. Please try again.");
      } finally { setBusy(false); }
      return;
    }
    if ((forgot && resetToken || tab === 'register') && password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    if (tab === 'register' && !agreed) {
      setError('Please agree to the Terms & Privacy Policy to continue.');
      return;
    }
    setBusy(true);
    try {
      if (tab === 'register') await register({ fullName: name, email, password });
      else if (forgot && resetToken) await resetPassword(resetToken, password);
      else await login(email, password);
      await finishAuth();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'We could not sign you in. Please try again.');
    } finally { setBusy(false); }
  };

  if (!isOpen) return null;

  const mismatch = confirm.length > 0 && password !== confirm;
  const passwordFields = (confirmLabel = 'Confirm password', confirmPlaceholder = 'Re-enter password') => (
    <div className="kyraa-auth-password-pair">
      <label className="kyraa-auth-field">
        <span>Password</span>
        <span className="kyraa-auth-input-wrap">
          <input required type={showPassword ? 'text' : 'password'} autoComplete={resetToken || tab === 'register' ? 'new-password' : 'current-password'} minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={resetToken ? 'Create password' : 'Enter password'} />
          <button type="button" className="kyraa-auth-eye" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((shown) => !shown)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
        </span>
      </label>
      <label className="kyraa-auth-field">
        <span>{confirmLabel}</span>
        <span className="kyraa-auth-input-wrap">
          <input required type={showConfirmPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} value={confirm} onChange={(event) => setConfirm(event.target.value)} placeholder={confirmPlaceholder} aria-invalid={mismatch} aria-describedby={mismatch ? 'kyraa-auth-confirm-error' : undefined} />
          <button type="button" className="kyraa-auth-eye" aria-label={showConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'} onClick={() => setShowConfirmPassword((shown) => !shown)}>{showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
        </span>
        <small id="kyraa-auth-confirm-error" className="kyraa-auth-field-error">{mismatch ? 'Passwords do not match' : '\u00a0'}</small>
      </label>
    </div>
  );

  return createPortal(
    <div className="kyraa-auth-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeAuthModal(); }}>
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="kyraa-auth-title" className="kyraa-auth-card">
        <div className="kyraa-auth-photo" aria-hidden="true">
          <div className="kyraa-auth-desktop-wordmark"><span>KYRAA</span><small>STYLE</small><i /></div>
        </div>
        <div className="kyraa-auth-pane">
          <button type="button" onClick={closeAuthModal} aria-label="Close sign in" className="kyraa-auth-close"><X size={18} /></button>
          <span className="kyraa-auth-handle" aria-hidden="true" />
          <div className="kyraa-auth-mobile-wordmark" aria-hidden="true"><span>KYRAA</span><small>STYLE</small></div>
          <div className="kyraa-auth-content">
            {!forgot ? <>
              <h1 id="kyraa-auth-title" className="kyraa-auth-title">Kyraa Style</h1>
              <form key={tab} onSubmit={(event) => void submit(event)} className={`kyraa-auth-form ${tab === 'register' ? 'is-register' : ''}`}>
                {tab === 'register' && <label className="kyraa-auth-field">
                  <span>Full name</span>
                  <input required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" />
                </label>}
                <label className="kyraa-auth-field">
                  <span>Email address</span>
                  <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email address" />
                </label>
                {tab === 'register' ? passwordFields() : (
                  <label className="kyraa-auth-field">
                    <span className="kyraa-auth-label-row"><span>Password</span><button type="button" onClick={() => { setForgot(true); setError(''); setMessage(''); }} className="kyraa-auth-link">Forgot password?</button></span>
                    <span className="kyraa-auth-input-wrap">
                      <input required type={showPassword ? 'text' : 'password'} autoComplete="current-password" minLength={1} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter password" />
                      <button type="button" className="kyraa-auth-eye" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((shown) => !shown)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
                    </span>
                  </label>
                )}
                {tab === 'register' && <label className="kyraa-auth-terms"><input type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} /><span>I agree to the <a href="/terms">Terms</a> &amp; <a href="/privacy">Privacy Policy</a></span></label>}
                {error && <p role="alert" className="kyraa-auth-error">{error}</p>}
                {user && error && <button type="button" onClick={() => void retryBagSync()} disabled={busy} className="kyraa-auth-retry">Retry bag sync and continue</button>}
                <button type="submit" disabled={busy || mismatch} className="kyraa-auth-submit">
                  {busy ? <><LoaderCircle size={16} className="animate-spin" />Please wait</> : tab === 'login' ? 'Login' : 'Create account'}
                </button>
              </form>
              <div className="kyraa-auth-divider"><span />Or login with<span /></div>
              <button ref={googleRef} type="button" className="kyraa-auth-google" onClick={() => {
                  const google = window.google?.accounts?.id;
                  if (!google) { setError('Google sign-in is still loading. Please try again.'); return; }
                  google.prompt();
                }}>
                  <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.7c3.9-3.6 6-8.8 6-15Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.7-5.1c-1.9 1.3-4.1 2-6.8 2-5.2 0-9.6-3.5-11.2-8.2H5.9v5.2A20 20 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.8 27.8a12 12 0 0 1 0-7.6V15H5.9a20 20 0 0 0 0 17.9l6.9-5.1Z"/><path fill="#EA4335" d="M24 12c3 0 5.7 1 7.8 3l5.8-5.8A19.3 19.3 0 0 0 24 4 20 20 0 0 0 5.9 15l6.9 5.2C14.4 15.5 18.8 12 24 12Z"/></svg>
                  <span>Continue with Google</span>
              </button>
              <p className="kyraa-auth-switch">{tab === 'login' ? <>Don’t have an account? <button type="button" onClick={() => { setTab('register'); setError(''); setMessage(''); setConfirm(''); }}>Sign up</button></> : <>Already have an account? <button type="button" onClick={() => { setTab('login'); setError(''); setMessage(''); setConfirm(''); }}>Login</button></>}</p>
            </> : <form key={resetToken ? 'reset-password' : 'forgot-password'} onSubmit={(event) => void submit(event)} className="kyraa-auth-form is-forgot">
              <h1 id="kyraa-auth-title" className="kyraa-auth-title">{resetToken ? 'Create new password' : 'Forgot password?'}</h1>
              <button type="button" onClick={() => { setForgot(false); setMessage(''); setError(''); }} className="kyraa-auth-back"><ArrowLeft size={15} /> Back to login</button>
              {resetToken ? passwordFields('Confirm new password', 'Re-enter password') : <label className="kyraa-auth-field">
                <span>Email address</span>
                <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
              </label>}
              {error && <p role="alert" className="kyraa-auth-error">{error}</p>}
              <button type="submit" disabled={busy || Boolean(resetToken && mismatch)} className="kyraa-auth-submit">
                {busy ? <><LoaderCircle size={16} className="animate-spin" />Please wait</> : resetToken ? 'Reset password' : 'Send reset link'}
              </button>
              {message && <p role="status" className="kyraa-auth-message">{message}</p>}
            </form>}
          </div>
        </div>
      </section>
    </div>,
    document.body
  );
};
