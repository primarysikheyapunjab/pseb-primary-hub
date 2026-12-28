import { FormEvent, useEffect, useRef, useState } from 'react';
import type { ConfirmationResult, RecaptchaVerifier } from 'firebase/auth';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { DICT } from '../config/i18n';
import { startPhoneOtpSignIn } from '../lib/firebase';
import type { Lang } from '../types/app';
import { normalizePhoneE164 } from '../utils/adminAuth';

interface AdminAuthGateProps {
  lang: Lang;
  loading: boolean;
  signingIn: boolean;
  errorMsg: string | null;
  showGoogleSignIn: boolean;
  showEmailSignIn: boolean;
  showPhoneSignIn: boolean;
  onEmailSignIn: (email: string, password: string, rememberDevice: boolean) => void;
  onGoogleSignIn: (rememberDevice: boolean) => void;
  onPhoneVerified: (
    confirmation: ConfirmationResult,
    otp: string,
    phoneE164: string
  ) => Promise<void>;
  onPhoneSendFailed: (phoneE164: string, reason: string) => void;
  onPasswordReset: (email: string) => Promise<void>;
}

const RECAPTCHA_CONTAINER_ID = 'admin-recaptcha-container';

export function AdminAuthGate({
  lang,
  loading,
  signingIn,
  errorMsg,
  showGoogleSignIn,
  showEmailSignIn,
  showPhoneSignIn,
  onEmailSignIn,
  onGoogleSignIn,
  onPhoneVerified,
  onPhoneSendFailed,
  onPasswordReset,
}: AdminAuthGateProps) {
  const t = DICT[lang];
  const anyVisible = showGoogleSignIn || showEmailSignIn || showPhoneSignIn;
  const effectiveEmailVisible = showEmailSignIn || !anyVisible;
  const effectivePhoneVisible = showPhoneSignIn;
  const effectiveGoogleVisible = showGoogleSignIn;

  const [mode, setMode] = useState<'email' | 'phone'>(
    effectiveEmailVisible ? 'email' : 'phone'
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [phoneE164, setPhoneE164] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [sendingReset, setSendingReset] = useState(false);
  const verifierRef = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => {
    if (mode === 'email' && !effectiveEmailVisible && effectivePhoneVisible) {
      setMode('phone');
    } else if (mode === 'phone' && !effectivePhoneVisible && effectiveEmailVisible) {
      setMode('email');
    }
  }, [effectiveEmailVisible, effectivePhoneVisible, mode]);

  useEffect(() => {
    return () => {
      if (verifierRef.current) {
        try {
          verifierRef.current.clear();
        } catch {
          // Ignore cleanup errors
        }
        verifierRef.current = null;
      }
    };
  }, []);

  const clearVerifier = () => {
    if (verifierRef.current) {
      try {
        verifierRef.current.clear();
      } catch {
        // Ignore cleanup errors
      }
      verifierRef.current = null;
    }
  };

  const busy = loading || signingIn || sendingReset || sendingOtp;
  const activeError = errorMsg || localError;
  const hasFormTabs = effectiveEmailVisible && effectivePhoneVisible;

  const handleEmailSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setStatusNotice(null);
      setLocalError(t.admin.auth.missingFields);
      return;
    }
    setLocalError(null);
    setStatusNotice(null);
    onEmailSignIn(cleanEmail, password, rememberDevice);
  };

  const handleResetPassword = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setStatusNotice(null);
      setLocalError(t.admin.auth.resetEnterEmail);
      return;
    }
    setLocalError(null);
    setStatusNotice(null);
    setSendingReset(true);
    try {
      await onPasswordReset(cleanEmail);
    } finally {
      setSendingReset(false);
      // Always display generic message without revealing allowed emails
      setStatusNotice(t.admin.auth.resetSentGeneric);
    }
  };

  const handleSendOtp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const normalized = normalizePhoneE164(phoneInput);
    if (!normalized) {
      setStatusNotice(null);
      setLocalError(t.admin.auth.invalidPhone);
      return;
    }
    setLocalError(null);
    setStatusNotice(null);
    setSendingOtp(true);
    clearVerifier();
    try {
      const res = await startPhoneOtpSignIn(
        normalized,
        RECAPTCHA_CONTAINER_ID,
        rememberDevice
      );
      verifierRef.current = res.verifier;
      setConfirmation(res.confirmation);
      setPhoneE164(normalized);
      setOtpInput('');
      setStatusNotice(t.admin.auth.otpSentMsg);
    } catch (err) {
      clearVerifier();
      const code =
        err && typeof err === 'object' && 'code' in err ? String(err.code) : 'otp_send_failed';
      onPhoneSendFailed(normalized, code);
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanOtp = otpInput.replace(/[^\d]/g, '');
    if (!confirmation || !phoneE164 || cleanOtp.length !== 6) {
      setStatusNotice(null);
      setLocalError(t.admin.auth.invalidOtp);
      return;
    }
    setLocalError(null);
    setStatusNotice(null);
    await onPhoneVerified(confirmation, cleanOtp, phoneE164);
  };

  return (
    <div className="max-w-md mx-auto py-8 sm:py-14 view-enter">
      <section className="theme-surface p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-3">
          <div
            className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center shadow-lg"
            style={{
              background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)',
              color: '#fde68a',
            }}
          >
            <ShieldCheck className="w-8 h-8" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            <h1
              className="text-2xl sm:text-[26px] font-extrabold tracking-tight"
              style={{ color: 'var(--text)' }}
            >
              {t.admin.auth.title}
            </h1>
            <p
              className="text-sm leading-relaxed max-w-xs mx-auto"
              style={{ color: 'var(--text-muted)' }}
            >
              {t.admin.auth.subtitle}
            </p>
          </div>
        </div>

        {activeError && (
          <div
            role="alert"
            className="p-3.5 rounded-2xl text-sm font-bold flex items-start gap-2.5 text-left"
            style={{
              backgroundColor: 'var(--danger-soft)',
              color: 'var(--danger)',
              border: '1px solid var(--danger)',
            }}
          >
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{activeError}</span>
          </div>
        )}

        {statusNotice && (
          <div
            role="status"
            className="p-3.5 rounded-2xl text-sm font-semibold flex items-start gap-2.5 text-left"
            style={{
              backgroundColor: 'var(--success-soft)',
              color: 'var(--success)',
              border: '1px solid var(--success)',
            }}
          >
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{statusNotice}</span>
          </div>
        )}

        {/* Email/Password vs Phone OTP Mode Switcher */}
        {hasFormTabs && (
          <div
            role="tablist"
            className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl theme-surface-muted"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'email'}
              onClick={() => {
                setMode('email');
                setLocalError(null);
                setStatusNotice(null);
              }}
              className={`min-h-[40px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                mode === 'email' ? 'theme-btn-primary' : ''
              }`}
              style={mode === 'email' ? undefined : { color: 'var(--text-muted)' }}
            >
              <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.admin.auth.emailTab}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'phone'}
              onClick={() => {
                setMode('phone');
                setLocalError(null);
                setStatusNotice(null);
              }}
              className={`min-h-[40px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                mode === 'phone' ? 'theme-btn-primary' : ''
              }`}
              style={mode === 'phone' ? undefined : { color: 'var(--text-muted)' }}
            >
              <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.admin.auth.phoneTab}</span>
            </button>
          </div>
        )}

        {/* Email & Password Form */}
        {effectiveEmailVisible && (!effectivePhoneVisible || mode === 'email') && (
          <form onSubmit={handleEmailSubmit} autoComplete="off" className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label
                htmlFor="admin-login-email"
                className="block text-xs font-bold"
                style={{ color: 'var(--text-subtle)' }}
              >
                {t.admin.auth.emailLabel}
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--text-subtle)' }}
                  aria-hidden="true"
                />
                <input
                  id="admin-login-email"
                  name="admin_login_email"
                  type="email"
                  inputMode="email"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (localError) setLocalError(null);
                  }}
                  placeholder={t.admin.auth.emailPlaceholder}
                  disabled={busy}
                  className="w-full min-h-[48px] pl-10 pr-4 text-sm font-medium theme-surface-muted outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)] disabled:opacity-60"
                  style={{ color: 'var(--text)' }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="admin-login-password"
                  className="block text-xs font-bold"
                  style={{ color: 'var(--text-subtle)' }}
                >
                  {t.admin.auth.passwordLabel}
                </label>
                <button
                  type="button"
                  onClick={() => void handleResetPassword()}
                  disabled={busy}
                  className="text-xs font-semibold cursor-pointer hover:underline disabled:opacity-50"
                  style={{ color: 'var(--accent)' }}
                >
                  {sendingReset
                    ? t.admin.auth.resetSending
                    : t.admin.auth.forgotPasswordLink}
                </button>
              </div>
              <div className="relative">
                <Lock
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--text-subtle)' }}
                  aria-hidden="true"
                />
                <input
                  id="admin-login-password"
                  name="admin_login_password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="off"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (localError) setLocalError(null);
                  }}
                  placeholder={t.admin.auth.passwordPlaceholder}
                  disabled={busy}
                  className="w-full min-h-[48px] pl-10 pr-12 text-sm font-medium theme-surface-muted outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)] disabled:opacity-60"
                  style={{ color: 'var(--text)' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? t.admin.auth.hidePassword : t.admin.auth.showPassword
                  }
                  aria-pressed={showPassword}
                  disabled={busy}
                  className="w-10 h-10 absolute right-1 top-1/2 -translate-y-1/2 rounded-xl flex items-center justify-center cursor-pointer hover:bg-[var(--surface-hover)] disabled:opacity-50"
                  style={{ color: 'var(--text-subtle)' }}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="theme-btn-primary w-full min-h-[50px] px-6 text-sm sm:text-base font-extrabold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <span>{busy ? t.admin.auth.signingIn : t.admin.auth.emailSignInBtn}</span>
            </button>
          </form>
        )}

        {/* Phone OTP Form */}
        {effectivePhoneVisible && (!effectiveEmailVisible || mode === 'phone') && (
          confirmation ? (
            <form onSubmit={(e) => void handleVerifyOtp(e)} autoComplete="off" className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="admin-login-otp"
                    className="block text-xs font-bold"
                    style={{ color: 'var(--text-subtle)' }}
                  >
                    {t.admin.auth.otpLabel}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmation(null);
                      setOtpInput('');
                      setStatusNotice(null);
                      clearVerifier();
                    }}
                    className="text-xs font-semibold cursor-pointer hover:underline"
                    style={{ color: 'var(--accent)' }}
                  >
                    {t.admin.auth.changePhone}
                  </button>
                </div>
                <input
                  id="admin-login-otp"
                  name="admin_login_otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="off"
                  value={otpInput}
                  onChange={(e) => {
                    setOtpInput(e.target.value.replace(/[^\d]/g, '').slice(0, 6));
                    if (localError) setLocalError(null);
                  }}
                  placeholder={t.admin.auth.otpPlaceholder}
                  disabled={busy}
                  className="w-full min-h-[48px] px-4 text-center text-lg font-extrabold tracking-[0.3em] theme-surface-muted outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                  style={{ color: 'var(--text)', fontFamily: 'var(--font-mono)' }}
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="theme-btn-primary w-full min-h-[50px] px-6 text-sm sm:text-base font-extrabold cursor-pointer disabled:opacity-60"
              >
                {busy ? t.admin.auth.signingIn : t.admin.auth.verifyOtpBtn}
              </button>
            </form>
          ) : (
            <form onSubmit={(e) => void handleSendOtp(e)} autoComplete="off" className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-login-phone"
                  className="block text-xs font-bold"
                  style={{ color: 'var(--text-subtle)' }}
                >
                  {t.admin.auth.phoneLabel}
                </label>
                <div className="relative">
                  <Phone
                    className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ color: 'var(--text-subtle)' }}
                    aria-hidden="true"
                  />
                  <input
                    id="admin-login-phone"
                    name="admin_login_phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="off"
                    value={phoneInput}
                    onChange={(e) => {
                      setPhoneInput(e.target.value);
                      if (localError) setLocalError(null);
                    }}
                    placeholder={t.admin.auth.phonePlaceholder}
                    disabled={busy}
                    className="w-full min-h-[48px] pl-10 pr-4 text-sm font-medium theme-surface-muted outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)] disabled:opacity-60"
                    style={{ color: 'var(--text)', fontFamily: 'var(--font-mono)' }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="theme-btn-primary w-full min-h-[50px] px-6 text-sm sm:text-base font-extrabold cursor-pointer disabled:opacity-60"
              >
                {sendingOtp ? t.admin.auth.sendingOtp : t.admin.auth.sendOtpBtn}
              </button>
            </form>
          )
        )}

        <label
          htmlFor="admin-remember-device"
          className="flex items-center gap-2.5 select-none cursor-pointer text-xs sm:text-sm font-semibold px-1"
          style={{ color: 'var(--text-muted)' }}
        >
          <input
            id="admin-remember-device"
            type="checkbox"
            checked={rememberDevice}
            onChange={(e) => setRememberDevice(e.target.checked)}
            disabled={busy}
            className="w-4 h-4 rounded accent-[var(--accent)] cursor-pointer shrink-0"
          />
          <span>{t.admin.auth.rememberDevice}</span>
        </label>

        {(effectiveEmailVisible || effectivePhoneVisible) && effectiveGoogleVisible && (
          <div className="flex items-center gap-3" aria-hidden="true">
            <div className="h-px flex-1" style={{ backgroundColor: 'var(--border)' }} />
            <span
              className="text-xs font-bold uppercase tracking-wide"
              style={{ color: 'var(--text-subtle)' }}
            >
              {t.admin.auth.orDivider}
            </span>
            <div className="h-px flex-1" style={{ backgroundColor: 'var(--border)' }} />
          </div>
        )}

        {effectiveGoogleVisible && (
          <button
            type="button"
            onClick={() => onGoogleSignIn(rememberDevice)}
            disabled={busy}
            className="theme-btn-secondary w-full min-h-[50px] px-6 text-sm sm:text-base font-bold flex items-center justify-center gap-3 cursor-pointer disabled:opacity-60"
          >
            <svg
              className="w-5 h-5 shrink-0 rounded-full bg-white p-0.5"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                fill="#4285F4"
                d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.88-3c-1.07.72-2.45 1.15-4.05 1.15-3.12 0-5.76-2.1-6.7-4.93H1.3v3.09A12 12 0 0 0 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.3 14.32A7.2 7.2 0 0 1 4.92 12c0-.8.14-1.58.38-2.32V6.59H1.3A12 12 0 0 0 0 12c0 1.94.46 3.77 1.3 5.41l4-3.09z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.76 0 3.34.6 4.58 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.3 6.59l4 3.09c.94-2.83 3.58-4.93 6.7-4.93z"
              />
            </svg>
            <span>{busy ? t.admin.auth.signingIn : t.admin.auth.signInBtn}</span>
          </button>
        )}

        {/* Invisible Firebase Phone Auth reCAPTCHA container */}
        <div id={RECAPTCHA_CONTAINER_ID} />

        <div
          className="pt-4 border-t border-[var(--border)] flex items-center justify-center gap-1.5 text-xs font-medium text-center"
          style={{ color: 'var(--text-subtle)' }}
        >
          <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{t.admin.auth.publicOpenNote}</span>
        </div>
      </section>
    </div>
  );
}
