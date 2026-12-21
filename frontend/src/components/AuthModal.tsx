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
          renderButton: (element: HTMLElement, options: Record<string, unknown>) => void;
          cancel: () => void;
          prompt: () => void;
        };
      };
    };
  }
}

const GOOGLE_SCRIPT = 'https://accounts.google.com/gsi/client';
const HOLD_MS = 1500;
const SLIDE_MS = 600;
const AUTH_SLIDES = [
  { src: '/login-modal-model.webp', alt: 'Model wearing a cream embroidered Kyraa outfit' },
  { src: '/eqo5nq2ywdmyfou3jmln.webp', alt: 'Model wearing a festive Kyraa designer outfit' },
  { src: '/b5b565a8-ee81-4096-b7b4-b92b898711a5.webp', alt: 'Model wearing a traditional Kyraa fashion look' }
];
let googleScriptPromise: Promise<void> | null = null;
let initializedGoogleClientId: string | null = null;
let googleCredentialHandler: ((credential: string) => void) | null = null;
const loadGoogleScript = () => {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (googleScriptPromise) return googleScriptPromise;
  googleScriptPromise = new Promise<void>((resolve, reject) => {
    let script = document.querySelector<HTMLScriptElement>(`script[src="${GOOGLE_SCRIPT}"]`);
    let settled = false;
    const finish = (error?: Error) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      script?.removeEventListener('load', onLoad);
      script?.removeEventListener('error', onError);
      if (error) reject(error); else resolve();
    };
    const onLoad = () => window.google?.accounts?.id ? finish() : finish(new Error('Google Identity Services is unavailable'));
    const onError = () => finish(new Error('Google GIS script failed to load'));
    const timeout = window.setTimeout(() => finish(new Error('Google GIS script timed out')), 10000);
    if (!script) {
      script = document.createElement('script');
      script.src = GOOGLE_SCRIPT;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
    script.addEventListener('load', onLoad, { once: true });
    script.addEventListener('error', onError, { once: true });
    if (window.google?.accounts?.id) finish();
  });
  return googleScriptPromise;
};
const validReturn = (value?: string | null) => value?.startsWith('/checkout/') && !value.startsWith('//') ? value : null;
const isMobileAuthViewport = () => window.matchMedia('(max-width:819px), (max-height:500px) and (max-width:1000px)').matches;

export const AuthModal: React.FC = () => {
  const { isOpen, returnTo, resetToken, closeAuthModal } = useAuthModal();
  const { user, login, register, googleLogin, resetPassword } = useAuth();
  const { items, syncCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const dialogRef = useRef<HTMLDivElement>(null);
  const googleRef = useRef<HTMLDivElement>(null);
  const dragStartY = useRef<number | null>(null);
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
  const [googleReady, setGoogleReady] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [photoSlides, setPhotoSlides] = useState<typeof AUTH_SLIDES>([]);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [slideTransition, setSlideTransition] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [viewportHeight, setViewportHeight] = useState<number | null>(null);

  useEffect(() => {
    if (!isOpen || isMobileAuthViewport() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let alive = true;
    void Promise.all(AUTH_SLIDES.map(async (slide) => {
      const image = new Image();
      image.src = slide.src;
      try { await image.decode(); return slide; } catch { return null; }
    })).then((results) => {
      if (!alive) return;
      const loaded = results.filter((slide): slide is typeof AUTH_SLIDES[number] => slide !== null);
      setPhotoSlides(loaded);
      setPhotoIndex(0);
    });
    return () => { alive = false; };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || photoSlides.length < 2 || slideTransition || isMobileAuthViewport() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer = 0;
    let remaining = HOLD_MS;
    let deadline = 0;
    const schedule = (delay: number) => {
      if (document.hidden) return;
      remaining = delay;
      deadline = Date.now() + delay;
      timer = window.setTimeout(() => {
        setSlideTransition(true);
        setPhotoIndex((index) => index + 1);
      }, delay);
    };
    const onVisibility = () => {
      if (document.hidden) {
        window.clearTimeout(timer);
        remaining = Math.max(0, deadline - Date.now());
      } else schedule(remaining);
    };
    schedule(HOLD_MS);
    document.addEventListener('visibilitychange', onVisibility);
    return () => { window.clearTimeout(timer); document.removeEventListener('visibilitychange', onVisibility); };
  }, [isOpen, photoSlides, photoIndex, slideTransition]);

  const finishPhotoSlide = () => {
    if (!slideTransition) return;
    if (photoIndex >= photoSlides.length) {
      setSlideTransition(false);
      setPhotoIndex(0);
    } else {
      setSlideTransition(false);
    }
  };

  useEffect(() => {
    setForgot(Boolean(resetToken));
    setError('');
    setMessage('');
  }, [resetToken]);

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const isMobile = isMobileAuthViewport();
    const timer = isMobile ? 0 : window.setTimeout(() => dialogRef.current?.querySelector<HTMLElement>('input')?.focus(), 20);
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
    const oldOverflow = document.body.style.overflow;
    const oldPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
    document.body.style.overflow = 'hidden';
    if (scrollbarWidth) document.body.style.paddingRight = `${scrollbarWidth}px`;
    return () => {
      if (timer) window.clearTimeout(timer);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = oldOverflow;
      document.body.style.paddingRight = oldPaddingRight;
      previous?.focus();
    };
  }, [isOpen, closeAuthModal]);

  useEffect(() => {
    if (!isOpen || !isMobileAuthViewport()) return;
    const viewport = window.visualViewport;
    const update = () => setViewportHeight(viewport?.height ?? window.innerHeight);
    update();
    viewport?.addEventListener('resize', update);
    viewport?.addEventListener('scroll', update);
    return () => { viewport?.removeEventListener('resize', update); viewport?.removeEventListener('scroll', update); setViewportHeight(null); };
  }, [isOpen]);

  const handleSheetTouchStart = (event: React.TouchEvent<HTMLElement>) => {
    const card = dialogRef.current;
    if (!card || event.touches.length !== 1) return;
    const y = event.touches[0].clientY;
    if (y - card.getBoundingClientRect().top <= 112) dragStartY.current = y;
  };
  const handleSheetTouchMove = (event: React.TouchEvent<HTMLElement>) => {
    if (dragStartY.current === null || event.touches.length !== 1) return;
    setDragY(Math.max(0, event.touches[0].clientY - dragStartY.current));
  };
  const handleSheetTouchEnd = () => {
    if (dragY > 80) closeAuthModal();
    dragStartY.current = null;
    setDragY(0);
  };
  const focusMobileInput = (event: React.FocusEvent<HTMLInputElement>) => {
    if (isMobileAuthViewport()) {
      const input = event.currentTarget;
      window.setTimeout(() => input.scrollIntoView({ block: 'center', behavior: 'smooth' }), 80);
    }
  };

  useEffect(() => {
    if (!isOpen || forgot) return;
    const rawClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    const clientId = rawClientId?.trim();
    setGoogleReady(false);
    if (!clientId || /^(your[-_ ]|placeholder|replace[-_ ]|<|\[)/i.test(clientId)) {
      setGoogleLoading(false);
      if (import.meta.env.DEV) console.error('[Google sign-in] VITE_GOOGLE_CLIENT_ID is missing or is a placeholder. Set it before starting Vite.');
      setError('Google sign-in is not configured. Try email login.');
      return;
    }
    setGoogleLoading(true);
    let active = true;
    googleCredentialHandler = (credential) => {
      if (!active) return;
      setBusy(true);
      setError('');
      void googleLogin(credential).then(finishAuth).catch((cause: unknown) => {
        if (import.meta.env.DEV) console.error('[Google sign-in] callback failed:', cause);
        setError(cause instanceof Error ? `Google sign-in failed: ${cause.message}` : 'Google sign-in failed. Please try again.');
      }).finally(() => setBusy(false));
    };
    void loadGoogleScript().then(() => {
      if (!active) return;
      return fetch(`${API_BASE_URL}/auth/google/status`, { headers: { Accept: 'application/json' } }).then(async (response) => {
        if (!response.ok) throw new Error('Google sign-in service is unavailable');
        const status = await response.json();
        if (!status.configured) throw new Error('Google sign-in is not configured on the server');
      });
    }).then(() => {
      if (!active) return;
      const google = window.google?.accounts?.id;
      if (!google || !googleRef.current) throw new Error('Google Identity Services is unavailable');
      if (initializedGoogleClientId !== clientId) {
        google.initialize({ client_id: clientId, callback: (response: { credential?: string }) => {
          if (!response.credential) {
            if (import.meta.env.DEV) console.error('[Google sign-in] callback returned no credential', response);
            setError('Google could not verify this sign-in. Please try again.');
            return;
          }
          googleCredentialHandler?.(response.credential);
        } });
        initializedGoogleClientId = clientId;
      }
      setGoogleReady(true);
      setGoogleLoading(false);
      setError('');
    }).catch((cause: unknown) => {
      if (import.meta.env.DEV) console.error('[Google sign-in] script/init failed:', cause);
      if (active) {
        setGoogleLoading(false);
        setError(cause instanceof Error && cause.message.includes('not configured')
          ? 'Google sign-in is not configured. Try email login.'
          : cause instanceof TypeError
            ? "Google sign-in service is unavailable. Use email login."
            : "Google sign-in couldn't load. Use email login.");
      }
    });
    return () => { active = false; googleCredentialHandler = null; };
  }, [isOpen, forgot, tab]);

  useEffect(() => {
    if (!isOpen || forgot || !googleReady || !googleRef.current) return;
    const container = googleRef.current;
    const render = () => {
      const google = window.google?.accounts?.id;
      if (!google) return;
      const width = Math.min(400, Math.round(container.getBoundingClientRect().width));
      if (!width) return;
      container.replaceChildren();
      google.renderButton(container, { theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', logo_alignment: 'center', width });
    };
    render();
    const observer = new ResizeObserver(render);
    observer.observe(container);
    return () => observer.disconnect();
  }, [isOpen, forgot, googleReady, tab]);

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
          <input required type={showPassword ? 'text' : 'password'} autoComplete={resetToken || tab === 'register' ? 'new-password' : 'current-password'} minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} onFocus={focusMobileInput} placeholder={resetToken ? 'Create password' : 'Enter password'} />
          <button type="button" className="kyraa-auth-eye" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((shown) => !shown)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
        </span>
      </label>
      <label className="kyraa-auth-field">
        <span>{confirmLabel}</span>
        <span className="kyraa-auth-input-wrap">
          <input required type={showConfirmPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} value={confirm} onChange={(event) => setConfirm(event.target.value)} onFocus={focusMobileInput} placeholder={confirmPlaceholder} aria-invalid={mismatch} aria-describedby={mismatch ? 'kyraa-auth-confirm-error' : undefined} />
          <button type="button" className="kyraa-auth-eye" aria-label={showConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'} onClick={() => setShowConfirmPassword((shown) => !shown)}>{showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
        </span>
        <small id="kyraa-auth-confirm-error" className="kyraa-auth-field-error">{mismatch ? 'Passwords do not match' : '\u00a0'}</small>
      </label>
    </div>
  );

  return createPortal(
    <div className="kyraa-auth-backdrop" style={viewportHeight ? { height: `${viewportHeight}px`, top: window.visualViewport?.offsetTop ?? 0, bottom: 'auto' } : undefined} onMouseDown={(event) => { if (event.target === event.currentTarget) closeAuthModal(); }}>
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="kyraa-auth-title" className={`kyraa-auth-card${dragY ? ' is-dragging' : ''}`} style={dragY ? { transform: `translateY(${dragY}px)` } : undefined} onTouchStart={handleSheetTouchStart} onTouchMove={handleSheetTouchMove} onTouchEnd={handleSheetTouchEnd} onTouchCancel={handleSheetTouchEnd}>
        <div className="kyraa-auth-photo">
          <div className={`kyraa-auth-photo-track${slideTransition ? ' is-sliding' : ''}`} style={{ transform: `translateX(-${photoIndex * 100}%)`, transitionDuration: slideTransition ? `${SLIDE_MS}ms` : '0ms' }} onTransitionEnd={finishPhotoSlide}>
            {photoSlides.map((slide, index) => <img key={slide.src} src={slide.src} alt={slide.alt} />)}
            {photoSlides.length > 1 && <img src={photoSlides[0].src} alt={photoSlides[0].alt} />}
          </div>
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
                  <input required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} onFocus={focusMobileInput} placeholder="Your name" />
                </label>}
                <label className="kyraa-auth-field">
                  <span>Email address</span>
                  <input required type="email" inputMode="email" autoComplete="email" autoCapitalize="none" autoCorrect="off" value={email} onChange={(event) => setEmail(event.target.value)} onFocus={focusMobileInput} placeholder="Email address" />
                </label>
                {tab === 'register' ? passwordFields() : (
                  <label className="kyraa-auth-field">
                    <span className="kyraa-auth-label-row"><span>Password</span><button type="button" onClick={() => { setForgot(true); setError(''); setMessage(''); }} className="kyraa-auth-link">Forgot password?</button></span>
                    <span className="kyraa-auth-input-wrap">
                      <input required type={showPassword ? 'text' : 'password'} autoComplete="current-password" minLength={1} value={password} onChange={(event) => setPassword(event.target.value)} onFocus={focusMobileInput} placeholder="Enter password" />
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
              {(googleReady || googleLoading) && <div className="kyraa-auth-divider"><span />Or login with<span /></div>}
              {(googleReady || googleLoading) && <div className={`kyraa-auth-google-shell ${googleReady ? 'is-ready' : ''}`} aria-busy={googleLoading}>
                <div className="kyraa-auth-google" aria-hidden={!googleReady}>
                  {googleReady && <>
                  <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.7c3.9-3.6 6-8.8 6-15Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.7-5.1c-1.9 1.3-4.1 2-6.8 2-5.2 0-9.6-3.5-11.2-8.2H5.9v5.2A20 20 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.8 27.8a12 12 0 0 1 0-7.6V15H5.9a20 20 0 0 0 0 17.9l6.9-5.1Z"/><path fill="#EA4335" d="M24 12c3 0 5.7 1 7.8 3l5.8-5.8A19.3 19.3 0 0 0 24 4 20 20 0 0 0 5.9 15l6.9 5.2C14.4 15.5 18.8 12 24 12Z"/></svg>
                  <span>Continue with Google</span>
                  </>}
                  {googleLoading && <span>Loading Google sign-in...</span>}
                </div>
                <div ref={googleRef} className="kyraa-auth-google-gis" />
              </div>}
              <p className="kyraa-auth-switch">{tab === 'login' ? <>Don’t have an account? <button type="button" onClick={() => { setTab('register'); setError(''); setMessage(''); setConfirm(''); }}>Sign up</button></> : <>Already have an account? <button type="button" onClick={() => { setTab('login'); setError(''); setMessage(''); setConfirm(''); }}>Login</button></>}</p>
            </> : <form key={resetToken ? 'reset-password' : 'forgot-password'} onSubmit={(event) => void submit(event)} className="kyraa-auth-form is-forgot">
              <h1 id="kyraa-auth-title" className="kyraa-auth-title">{resetToken ? 'Create new password' : 'Forgot password?'}</h1>
              <button type="button" onClick={() => { setForgot(false); setMessage(''); setError(''); }} className="kyraa-auth-back"><ArrowLeft size={15} /> Back to login</button>
              {resetToken ? passwordFields('Confirm new password', 'Re-enter password') : <label className="kyraa-auth-field">
                <span>Email address</span>
                <input required type="email" inputMode="email" autoComplete="email" autoCapitalize="none" autoCorrect="off" value={email} onChange={(event) => setEmail(event.target.value)} onFocus={focusMobileInput} placeholder="you@example.com" />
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
