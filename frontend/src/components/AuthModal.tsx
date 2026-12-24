import React, { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, LoaderCircle, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAuthModal } from '../context/AuthModalContext';
import { useCart } from '../context/CartContext';
import { apiUrl } from '../services/apiConfig';
import { authApi } from '../services/checkoutService';

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: Record<string, unknown>) => void;
          renderButton: (element: HTMLElement, options: Record<string, unknown>) => void;
        };
      };
    };
  }
}

const GOOGLE_SCRIPT = 'https://accounts.google.com/gsi/client';
const AUTH_PHOTOS = [
  { src: '/b5b565a8-ee81-4096-b7b4-b92b898711a5.webp', alt: 'Model wearing a yellow Kyraa co-ord outfit' },
  { src: '/login-modal-model.webp', alt: 'Model wearing a cream embroidered Kyraa dress' },
  { src: '/eqo5nq2ywdmyfou3jmln.webp', alt: 'Model wearing a light floral Kyraa outfit' }
];
let googleScriptPromise: Promise<void> | null = null;
let initializedGoogleClientId: string | null = null;
let googleCredentialHandler: ((credential: string) => void) | null = null;

const logGoogleFailure = (step: string, reason: string, status?: number) => {
  // Browser diagnostics intentionally omit OAuth credentials and ID tokens.
  console.warn('[Kyraa Google sign-in]', { step, reason, ...(status ? { status } : {}) });
};

const safeGoogleError = (cause: unknown) => {
  const raw = cause instanceof Error ? `${cause.name}: ${cause.message}` : 'Unknown Google Identity Services error';
  return raw
    .replace(/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g, '[redacted-token]')
    .replace(/(credential|id[_-]?token|access[_-]?token)(\s*[:=]\s*)[^\s,;]+/gi, '$1$2[redacted]')
    .slice(0, 180);
};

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
      if (error) {
        script?.remove();
        reject(error);
      } else resolve();
    };
    const onLoad = () => window.google?.accounts?.id ? finish() : finish(new Error('Google Identity Services is unavailable'));
    const onError = () => finish(new Error('Google GIS script failed to load'));
    const timeout = window.setTimeout(() => finish(new Error('Google GIS script timed out')), 10000);
    if (!script) {
      script = document.createElement('script');
      script.src = GOOGLE_SCRIPT;
      script.async = true;
      script.defer = true;
    }
    script.addEventListener('load', onLoad, { once: true });
    script.addEventListener('error', onError, { once: true });
    if (!script.isConnected) document.head.appendChild(script);
    if (window.google?.accounts?.id) finish();
  }).catch((error: unknown) => {
    googleScriptPromise = null;
    throw error;
  });
  return googleScriptPromise;
};

const validReturn = (value?: string | null) => value?.startsWith('/checkout/') && !value.startsWith('//') ? value : null;
const validEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
const GoogleGlyph = () => <svg className="kyraa-google-glyph" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.7c3.9-3.6 6-8.8 6-15Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.7-5.1c-1.9 1.3-4.1 2-6.8 2-5.2 0-9.6-3.5-11.2-8.2H5.9v5.2A20 20 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.8 27.8a12 12 0 0 1 0-7.6V15H5.9a20 20 0 0 0 0 17.9l6.9-5.1Z"/><path fill="#EA4335" d="M24 12c3 0 5.7 1 7.8 3l5.8-5.8A19.3 19.3 0 0 0 24 4 20 20 0 0 0 5.9 15l6.9 5.2C14.4 15.5 18.8 12 24 12Z"/></svg>;

export const AuthModal: React.FC = () => {
  const { isOpen, returnTo, closeAuthModal } = useAuthModal();
  const { verifyEmailCode, googleLogin } = useAuth();
  const { items, syncCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const dialogRef = useRef<HTMLDivElement>(null);
  const googleRef = useRef<HTMLDivElement>(null);
  const codeRefs = useRef<Array<HTMLInputElement | null>>([]);
  const googleClientId = useRef('');
  const googleSucceeded = useRef(false);
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [emailFeedback, setEmailFeedback] = useState<{ kind: 'error' | 'info'; text: string } | null>(null);
  const [codeFeedback, setCodeFeedback] = useState<{ kind: 'error' | 'info'; text: string } | null>(null);
  const [googleMessage, setGoogleMessage] = useState('');
  const [googleState, setGoogleState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [googleAttempt, setGoogleAttempt] = useState(0);
  const [googleRetryUsed, setGoogleRetryUsed] = useState(false);
  const [googleDiagnostic, setGoogleDiagnostic] = useState('');
  const [resendSeconds, setResendSeconds] = useState(0);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const finishAuth = useCallback(async () => {
    await syncCart(items);
    const destination = validReturn(returnTo) || (location.pathname.startsWith('/checkout/') ? location.pathname : null);
    closeAuthModal();
    if (destination) navigate(destination);
  }, [closeAuthModal, items, location.pathname, navigate, returnTo, syncCart]);

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => dialogRef.current?.querySelector<HTMLElement>('input')?.focus(), 30);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeAuthModal();
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusables = [...dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')];
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    const oldOverflow = document.body.style.overflow;
    const oldPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
    document.body.style.overflow = 'hidden';
    if (scrollbarWidth) document.body.style.paddingRight = `${scrollbarWidth}px`;
    document.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = oldOverflow;
      document.body.style.paddingRight = oldPaddingRight;
      previous?.focus();
    };
  }, [isOpen, closeAuthModal]);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setTimeout(() => setResendSeconds((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [resendSeconds]);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => {
      setReducedMotion(preference.matches);
      if (preference.matches) setPhotoIndex(0);
    };
    updatePreference();
    preference.addEventListener('change', updatePreference);
    return () => preference.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    if (!isOpen || reducedMotion) return;
    let timer = 0;
    const startIfVisible = () => {
      window.clearInterval(timer);
      if (document.visibilityState === 'visible') {
        timer = window.setInterval(() => setPhotoIndex((index) => (index + 1) % AUTH_PHOTOS.length), 5000);
      }
    };
    startIfVisible();
    document.addEventListener('visibilitychange', startIfVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', startIfVisible);
    };
  }, [isOpen, reducedMotion]);

  useEffect(() => {
    if (!isOpen || reducedMotion) return;
    const preload = new Image();
    preload.src = AUTH_PHOTOS[(photoIndex + 1) % AUTH_PHOTOS.length].src;
  }, [isOpen, photoIndex, reducedMotion]);

  useEffect(() => {
    if (!isOpen || step !== 'email') return;
    const rawClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    let clientId = rawClientId?.trim() || '';
    if (/^(your[-_ ]|placeholder|replace[-_ ]|<|\[)/i.test(clientId)) clientId = '';
    googleClientId.current = '';
    setGoogleState('loading');
    setGoogleMessage('');
    setGoogleDiagnostic('');

    let active = true;
    googleSucceeded.current = false;
    googleCredentialHandler = (credential) => {
      if (!active) return;
      googleSucceeded.current = true;
      setBusy(true);
      setGoogleMessage('');
      void googleLogin(credential).then(finishAuth).catch((cause: unknown) => {
        const message = cause instanceof Error ? cause.message : 'Please try again.';
        const status = typeof cause === 'object' && cause && 'status' in cause ? Number(cause.status) : 0;
        const networkFailure = status === 503 && /reach Google|timed out|verify sign-in/i.test(message);
        const diagnostic = networkFailure ? 'verify_network_error' : `api_error ${status || 'network'}`;
        logGoogleFailure(networkFailure ? 'google_verification' : 'auth_api', diagnostic, status || undefined);
        setGoogleDiagnostic(diagnostic);
        setGoogleMessage(networkFailure
          ? 'Google could not be reached to verify sign-in. Please try again or use email.'
          : status
            ? `Google sign-in failed (HTTP ${status}). ${message}`
            : 'Google sign-in failed. Please try again or use email.');
      }).finally(() => setBusy(false));
    };
    let setupStage: 'script' | 'status' | 'initialize' = 'script';
    let statusHttpCode = 0;
    const clientIdQuery = clientId ? `?clientId=${encodeURIComponent(clientId)}` : '';
    const statusController = new AbortController();
    const statusTimeout = window.setTimeout(() => statusController.abort(), 10_000);
    const statusCheck = fetch(apiUrl(`/auth/google/status${clientIdQuery}`), {
      headers: { Accept: 'application/json' },
      signal: statusController.signal
    })
      .then(async (response) => {
        statusHttpCode = response.status;
        if (!response.ok) throw new Error(`Google status request returned HTTP ${response.status}`);
        return { status: await response.json() };
      })
      .catch((cause: unknown) => ({ error: cause }))
      .finally(() => window.clearTimeout(statusTimeout));
    void Promise.all([
      loadGoogleScript(),
      statusCheck
    ])
      .then(([, statusResult]) => {
        setupStage = 'status';
        if ('error' in statusResult) {
          logGoogleFailure('status_endpoint', 'status_unreachable', statusHttpCode || undefined);
          throw new Error('google-status-unreachable');
        }
        const status = statusResult.status;
        if (!status.configured) {
          throw new Error('google-backend-not-configured');
        }
        if (status.matchesClientId === false) throw new Error('google-client-id-mismatch');
        if (!clientId) clientId = String(status.clientId || '').trim();
        if (!clientId || /^(your[-_ ]|placeholder|replace[-_ ]|<|\[)/i.test(clientId)) throw new Error('google-client-id-unavailable');
        googleClientId.current = clientId;
        return status;
      }).then(() => {
        if (!active) return;
        setupStage = 'initialize';
        const google = window.google?.accounts?.id;
        // The button container is rendered after googleState becomes "ready".
        // Checking its ref here runs one render too early and always fails.
        if (!google) throw new Error('Google Identity Services is unavailable');
        if (initializedGoogleClientId !== clientId) {
          google.initialize({
            client_id: clientId,
            ux_mode: 'popup',
            callback: (response: { credential?: string }) => {
              if (!response.credential) {
                setGoogleDiagnostic('sign_in_cancelled');
                setGoogleMessage('Google sign-in was cancelled. Please try again or use email.');
                return;
              }
              googleCredentialHandler?.(response.credential);
            }
          });
          initializedGoogleClientId = clientId;
        }
        setGoogleState('ready');
      }).catch((cause: unknown) => {
        const reason = cause instanceof Error ? cause.message : 'Unknown error';
        const isMismatch = reason === 'google-client-id-mismatch';
        const isServerConfig = reason === 'google-backend-not-configured';
        const isStatusUnreachable = reason === 'google-status-unreachable';
        const isFrontendClientIdMissing = reason === 'google-client-id-unavailable';
        const diagnostic = isMismatch
          ? 'client_id_mismatch'
          : isServerConfig
            ? 'not_configured'
            : isStatusUnreachable
              ? 'status_unreachable'
              : isFrontendClientIdMissing
                ? 'frontend_client_id_missing'
            : setupStage === 'script'
              ? /timed out/i.test(reason) ? 'script_timeout' : 'script_blocked'
              : setupStage === 'status' ? 'status_unreachable' : 'gis_init_error';
        const failureStep = isMismatch || isFrontendClientIdMissing
          ? 'client_configuration'
          : isServerConfig
            ? 'backend_configuration'
            : isStatusUnreachable
              ? 'status_endpoint'
            : setupStage === 'script'
              ? 'gis_script'
              : setupStage === 'status'
                ? 'status_endpoint'
                : 'gis_initialization';
        logGoogleFailure(failureStep, `${diagnostic}; ${safeGoogleError(cause)}`, setupStage === 'status' ? statusHttpCode || undefined : undefined);
        if (active) {
          setGoogleState('failed');
          setGoogleDiagnostic(diagnostic);
          setGoogleMessage(isMismatch
            ? 'Google sign-in setup does not match the server. Please try again or use email.'
            : isServerConfig
              ? 'Google sign-in is not configured on the server. Please use email.'
              : isStatusUnreachable
                ? "Couldn't reach the server, please try again."
                : isFrontendClientIdMissing
                  ? 'Google sign-in needs its frontend Client ID. Set VITE_GOOGLE_CLIENT_ID and restart the frontend.'
              : setupStage === 'script'
                ? /timed out/i.test(reason)
                  ? 'Google sign-in is taking too long to load. Check your connection or use email.'
                  : 'Google sign-in could not load. Check your connection or browser blocker, or use email.'
                : setupStage === 'status'
                  ? 'The Google sign-in service could not be reached. Please try again or use email.'
                  : 'Google sign-in could not start. Please try again or use email.');
        }
      });
    return () => { active = false; googleCredentialHandler = null; };
  }, [finishAuth, googleAttempt, googleLogin, isOpen, step]);

  useEffect(() => {
    if (!isOpen || step !== 'email') return;
    const reportOriginError = (message: string) => {
      if (!/origin not allowed|origin.*not.*allowed/i.test(message)) return;
      logGoogleFailure('authorized_origin', 'origin_not_allowed');
      setGoogleState('failed');
      setGoogleDiagnostic('origin_not_allowed');
      setGoogleMessage('This site is not allowed for Google sign-in. Check its Authorized JavaScript origins in Google Cloud Console.');
    };
    const onError = (event: ErrorEvent) => reportOriginError(`${event.message} ${event.error?.message || ''}`);
    const onRejection = (event: PromiseRejectionEvent) => reportOriginError(String(event.reason?.message || event.reason || ''));
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, [isOpen, step]);

  useEffect(() => {
    if (!isOpen || step !== 'email' || googleState !== 'ready' || !googleRef.current) return;
    const container = googleRef.current;
    const render = () => {
      const google = window.google?.accounts?.id;
      if (!google) return;
      const availableWidth = Math.round(container.getBoundingClientRect().width);
      const width = Math.max(200, Math.min(362, availableWidth));
      if (availableWidth < 200) return;
      container.replaceChildren();
      try {
        google.renderButton(container, { type: 'standard', theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', logo_alignment: 'center', width });
      } catch (cause) {
        const message = cause instanceof Error ? cause.message : String(cause);
        logGoogleFailure('gis_render_button', safeGoogleError(cause));
        setGoogleState('failed');
        setGoogleDiagnostic('gis_init_error');
        setGoogleMessage(`Google sign-in could not start. ${message}`);
      }
    };
    render();
    const observer = new ResizeObserver(render);
    observer.observe(container);
    return () => observer.disconnect();
  }, [googleState, isOpen, step, tab]);

  useEffect(() => {
    if (!isOpen || step !== 'email' || googleState !== 'ready') return;
    let leftWindow = false;
    let timer = 0;
    const onBlur = () => { leftWindow = true; };
    const onFocus = () => {
      if (!leftWindow) return;
      leftWindow = false;
      timer = window.setTimeout(() => {
        if (!googleSucceeded.current) {
          setGoogleDiagnostic('sign_in_cancelled');
          setGoogleMessage('Google sign-in was cancelled. Please try again or use email.');
        }
      }, 500);
    };
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
    };
  }, [googleState, isOpen, step]);

  const retryGoogle = () => {
    if (googleState === 'loading') return;
    if (googleRetryUsed) {
      setGoogleMessage('Google sign-in is unavailable right now. Please use your email.');
      return;
    }
    setGoogleRetryUsed(true);
    setGoogleMessage('');
    setGoogleDiagnostic('');
    setGoogleState('loading');
    setGoogleAttempt((attempt) => attempt + 1);
  };

  const requestCode = async (event?: FormEvent) => {
    event?.preventDefault();
    setEmailFeedback(null);
    const normalizedEmail = email.trim().toLowerCase();
    if (!validEmail(normalizedEmail)) {
      setEmailFeedback({ kind: 'error', text: 'Enter a valid email address.' });
      return;
    }
    if (tab === 'register' && !termsAccepted) {
      setEmailFeedback({ kind: 'error', text: 'Please agree to the Terms & Privacy Policy to continue.' });
      return;
    }
    setBusy(true);
    try {
      const result = await authApi.requestEmailCode(normalizedEmail, tab === 'register' ? 'signup' : 'login', termsAccepted);
      setEmail(normalizedEmail);
      setStep('code');
      setCode('');
      setResendSeconds(30);
      setCodeFeedback({ kind: 'info', text: result.message || 'Check your email for a six-digit sign-in code.' });
      window.setTimeout(() => codeRefs.current[0]?.focus(), 50);
    } catch (cause) {
      setEmailFeedback({ kind: 'error', text: cause instanceof Error ? cause.message : 'We could not send a sign-in code. Please try again.' });
    } finally { setBusy(false); }
  };

  const updateCode = (index: number, rawValue: string) => {
    const incoming = rawValue.replace(/\D/g, '');
    if (!incoming) {
      setCode((previous) => `${previous.slice(0, index)}${previous.slice(index + 1)}`.slice(0, 6));
      return;
    }
    const digits = [...code];
    incoming.slice(0, 6 - index).split('').forEach((digit, offset) => { digits[index + offset] = digit; });
    const next = digits.join('').slice(0, 6);
    setCode(next);
    setCodeFeedback(null);
    codeRefs.current[Math.min(index + incoming.length, 5)]?.focus();
  };

  const submitCode = async (event: FormEvent) => {
    event.preventDefault();
    if (!/^\d{6}$/.test(code)) {
      setCodeFeedback({ kind: 'error', text: 'Enter the six-digit code from your email.' });
      return;
    }
    setBusy(true);
    setCodeFeedback(null);
    try {
      await verifyEmailCode(email, code);
      await finishAuth();
    } catch (cause) {
      setCodeFeedback({ kind: 'error', text: cause instanceof Error ? cause.message : 'We could not verify that code. Please try again.' });
    } finally { setBusy(false); }
  };

  const switchTab = (next: 'login' | 'register') => {
    setTab(next);
    setStep('email');
    setCode('');
    setEmailFeedback(null);
    setCodeFeedback(null);
    setGoogleMessage('');
    setGoogleDiagnostic('');
    setGoogleRetryUsed(false);
    setTermsAccepted(false);
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="kyraa-auth-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeAuthModal(); }}>
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="kyraa-auth-title"
        className={`kyraa-auth-card is-${tab}${reducedMotion ? ' motion-reduced' : ''}`}
      >
        <button type="button" onClick={closeAuthModal} aria-label="Close sign in" className="kyraa-auth-close"><X size={19} /></button>
        <div className="kyraa-auth-photo" aria-label="Kyraa Style model collection">
          {AUTH_PHOTOS.map((photo, index) => <img key={photo.src} className={`kyraa-auth-photo-image ${photoIndex === index ? 'is-active' : ''}`} src={photo.src} alt={photo.alt} aria-hidden={photoIndex !== index} />)}
          <div className="kyraa-auth-photo-wordmark"><span>KYRAA</span><small>STYLE</small><i /></div>
        </div>
        <div className={`kyraa-auth-content ${step === 'code' ? 'is-code' : 'is-email'}`}>
          <h1 id="kyraa-auth-title" className="kyraa-auth-title">Kyraa Style</h1>
          {step === 'email' ? <>
            <form onSubmit={(event) => void requestCode(event)} className={`kyraa-auth-form is-${tab}`}>
              <label className="kyraa-auth-field">
                <span>Email address</span>
                <input type="email" autoComplete="email" autoCapitalize="none" autoCorrect="off" value={email} onChange={(event) => { setEmail(event.target.value); setEmailFeedback(null); }} placeholder="Email address" aria-label="Email address" aria-describedby={emailFeedback ? 'kyraa-auth-email-feedback' : undefined} />
              </label>
              {tab === 'register' && <label className="kyraa-auth-terms"><input type="checkbox" checked={termsAccepted} onChange={(event) => setTermsAccepted(event.target.checked)} /><span>I agree to the <a href="/terms-conditions">Terms</a> &amp; <a href="/privacy-policy">Privacy Policy</a></span></label>}
              <button type="submit" disabled={busy || (tab === 'register' && !termsAccepted)} className="kyraa-auth-submit">
                {busy ? <><LoaderCircle size={17} className="animate-spin" />Please wait</> : tab === 'login' ? 'Login' : 'Create account'}
              </button>
            </form>
            <div className="kyraa-auth-divider"><span />{tab === 'login' ? 'Or login with' : 'Or sign up with'}<span /></div>
            <div className="kyraa-auth-google-block">
              <div className="kyraa-auth-google-shell" aria-busy={googleState === 'loading'}>
                <button type="button" className="kyraa-auth-google-label" onClick={retryGoogle} tabIndex={googleState === 'ready' ? -1 : 0} aria-hidden={googleState === 'ready'}>
                  <GoogleGlyph />Continue with Google
                </button>
                {googleState === 'ready' && <div ref={googleRef} className="kyraa-auth-google-gis" aria-label="Continue with Google" />}
              </div>
              <p id="kyraa-auth-email-feedback" role="status" aria-live="polite" className={`kyraa-auth-google-message${googleMessage || emailFeedback ? ' has-message' : ''}`}>{googleMessage || emailFeedback?.text || ''}</p>
              {import.meta.env.DEV && googleDiagnostic && <small className="kyraa-auth-google-diagnostic">({googleDiagnostic})</small>}
            </div>
            <p className="kyraa-auth-switch">{tab === 'login' ? <>Don&apos;t have an account? <button type="button" onClick={() => switchTab('register')}>Sign up</button></> : <>Already have an account? <button type="button" onClick={() => switchTab('login')}>Login</button></>}</p>
          </> : <>
            <p className="kyraa-auth-code-caption">Enter the 6-digit code sent to <strong>{email}</strong>.</p>
            <form onSubmit={(event) => void submitCode(event)} className="kyraa-auth-form is-code">
              <fieldset className="kyraa-auth-code-fieldset">
                <legend>One-time code</legend>
                <div className="kyraa-auth-code-boxes" role="group" aria-label="Six-digit one-time code">
                  {Array.from({ length: 6 }, (_, index) => <input
                    key={index}
                    ref={(element) => { codeRefs.current[index] = element; }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? 'one-time-code' : 'off'}
                    pattern="[0-9]*"
                    maxLength={index === 0 ? 6 : 1}
                    value={code[index] || ''}
                    onChange={(event) => updateCode(index, event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Backspace' && !code[index] && index > 0) codeRefs.current[index - 1]?.focus();
                      if (event.key === 'ArrowLeft' && index > 0) codeRefs.current[index - 1]?.focus();
                      if (event.key === 'ArrowRight' && index < 5) codeRefs.current[index + 1]?.focus();
                    }}
                    onPaste={(event) => {
                      const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
                      if (pasted) { event.preventDefault(); setCode(pasted); setCodeFeedback(null); codeRefs.current[Math.min(pasted.length, 5)]?.focus(); }
                    }}
                    aria-label={`Code digit ${index + 1}`}
                    aria-invalid={codeFeedback?.kind === 'error'}
                  />)}
                </div>
              </fieldset>
              <p className={`kyraa-auth-inline kyraa-auth-code-feedback ${codeFeedback?.kind || 'info'}`} role="status" aria-live="polite">{codeFeedback?.text || ''}</p>
              <button type="submit" disabled={busy || code.length !== 6} className="kyraa-auth-submit">
                {busy ? <><LoaderCircle size={17} className="animate-spin" />Verifying</> : 'Verify'}
              </button>
            </form>
            <div className="kyraa-auth-code-actions">
              <button type="button" className="kyraa-auth-resend" disabled={busy || resendSeconds > 0} onClick={() => void requestCode()}>{resendSeconds > 0 ? `Resend code in 0:${String(resendSeconds).padStart(2, '0')}` : 'Resend code'}</button>
              <button type="button" className="kyraa-auth-back" onClick={() => { setStep('email'); setCode(''); setCodeFeedback(null); }}>Use a different email</button>
              <button type="button" className="kyraa-auth-back-login" onClick={() => switchTab('login')}>Back to login</button>
            </div>
          </>}
        </div>
      </section>
    </div>,
    document.body
  );
};
