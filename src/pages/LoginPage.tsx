import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Lock,
  Mail,
  Moon,
  ShieldCheck,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useTaskly } from '../context/TasklyContext';
import { BrandLogo } from '../components/BrandLogo';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { Button, Card, Input } from '../components/ui';
import {
  getLockoutStatus,
  isValidEmail,
  isValidName,
  loadUsers,
  validatePasswordPolicy,
  type GoogleJwtPayload,
} from '../utils/auth';

type AuthTab = 'signin' | 'signup';

export const LoginPage: React.FC = () => {
  const {
    state,
    toggleTheme,
    authAlert,
    clearAuthAlert,
    setAuthAlert,
    signInWithPassword,
    signUpWithPassword,
    signInWithGoogle,
  } = useTaskly();

  const hasLocalUsers = useMemo(() => loadUsers().length > 0, []);
  const [tab, setTab] = useState<AuthTab>(hasLocalUsers ? 'signin' : 'signup');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [lockSeconds, setLockSeconds] = useState(0);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const passwordValidation = useMemo(() => validatePasswordPolicy(password), [password]);

  // Countdown timer when temporarily locked out
  useEffect(() => {
    if (lockSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setLockSeconds((prev) => {
        if (prev <= 1) {
          clearAuthAlert();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockSeconds, clearAuthAlert]);

  // Check lockout status when email changes on sign-in tab
  useEffect(() => {
    if (tab !== 'signin' || !isValidEmail(email)) return;
    const status = getLockoutStatus(email);
    setLockSeconds(status.locked ? status.remainingSeconds : 0);
  }, [email, tab]);

  const switchTab = (next: AuthTab) => {
    setTab(next);
    setPassword('');
    setConfirmPassword('');
    setTouched({});
    clearAuthAlert();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || (tab === 'signin' && lockSeconds > 0)) return;

    setTouched({ name: true, email: true, password: true, confirmPassword: true });
    setSubmitting(true);
    try {
      if (tab === 'signin') {
        const res = await signInWithPassword(email, password, rememberMe);
        if (!res.ok && res.lockedSeconds) {
          setLockSeconds(res.lockedSeconds);
        }
      } else {
        await signUpWithPassword(name, email, password, confirmPassword, rememberMe);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleVerified = (payload: GoogleJwtPayload) => {
    signInWithGoogle(payload, rememberMe);
  };

  const handleGoogleError = (message: string) => {
    setAuthAlert({
      type: 'danger',
      title: 'Google verification failed',
      message,
    });
  };

  const alertStyles = {
    success: {
      container: 'border-[#16A34A]/35 bg-[var(--success-bg)] text-[#16A34A]',
      icon: CheckCircle2,
    },
    info: {
      container: 'border-[#3B82F6]/35 bg-[var(--info-bg)] text-[#2563EB] dark:text-[#60A5FA]',
      icon: Info,
    },
    warning: {
      container: 'border-[#F59E0B]/35 bg-[var(--warning-bg)] text-[#B45309] dark:text-[#FBBF24]',
      icon: AlertCircle,
    },
    danger: {
      container: 'border-[#EF4444]/35 bg-[var(--danger-bg)] text-[#EF4444]',
      icon: AlertCircle,
    },
  };

  const strengthColors = [
    'bg-[#EF4444]',
    'bg-[#EF4444]',
    'bg-[#F59E0B]',
    'bg-[#F59E0B]',
    'bg-[#2563EB]',
    'bg-[#16A34A]',
  ];

  const nameError = touched.name && tab === 'signup' && !isValidName(name);
  const emailError = touched.email && email.length > 0 && !isValidEmail(email);
  const confirmError =
    touched.confirmPassword &&
    tab === 'signup' &&
    confirmPassword.length > 0 &&
    password !== confirmPassword;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-primary)] relative">
      {/* Subtle radial backdrop */}
      <div
        className="pointer-events-none fixed inset-0 opacity-45 dark:opacity-35"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 15%, rgba(37, 99, 235, 0.14), transparent 42%), radial-gradient(circle at 80% 85%, rgba(96, 165, 250, 0.12), transparent 40%)',
        }}
      />

      {/* Top header */}
      <header className="relative z-10 flex h-16 items-center justify-between px-4 sm:px-8">
        <BrandLogo showTagline />
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          title={
            state.settings.theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'
          }
          className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
        >
          {state.settings.theme === 'dark' ? (
            <Sun className="h-[17px] w-[17px] text-[#60A5FA]" />
          ) : (
            <Moon className="h-[17px] w-[17px]" />
          )}
        </button>
      </header>

      {/* Main Auth Card */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-6">
        <div className="w-full max-w-[440px] animate-slide-up">
          <Card className="p-6 sm:p-8 shadow-[var(--shadow-md)] space-y-5">
            <div className="text-center">
              <h1 className="text-[22px] font-semibold tracking-tight text-[var(--text-primary)]">
                {tab === 'signin' ? 'Sign in to Taskly' : 'Create your account'}
              </h1>
              <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                {tab === 'signin'
                  ? 'Verify your identity to access your workspace.'
                  : 'Register with a strong password or verified Google account.'}
              </p>
            </div>

            {/* Segmented tabs */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="grid grid-cols-2 rounded-[10px] border border-[var(--border-color)] bg-[var(--bg-elevated)] p-1"
            >
              {[
                { id: 'signin' as const, label: 'Sign In' },
                { id: 'signup' as const, label: 'Create Account' },
              ].map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => switchTab(item.id)}
                    className={`rounded-[8px] py-1.5 text-[13px] font-semibold transition-all ${
                      active
                        ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Persistent Auth Alert Banner */}
            {authAlert && (
              <div
                role="alert"
                className={`flex items-start gap-2.5 rounded-[10px] border px-3.5 py-2.5 text-[12.5px] ${alertStyles[authAlert.type].container}`}
              >
                {React.createElement(alertStyles[authAlert.type].icon, {
                  className: 'mt-0.5 h-4 w-4 shrink-0',
                })}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold leading-snug">{authAlert.title}</p>
                  <p className="mt-0.5 text-[12px] opacity-90">{authAlert.message}</p>
                </div>
                <button
                  type="button"
                  onClick={clearAuthAlert}
                  aria-label="Dismiss alert"
                  className="rounded p-0.5 opacity-70 hover:opacity-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Google Sign-In Section */}
            <GoogleSignInButton
              theme={state.settings.theme}
              onVerified={handleGoogleVerified}
              onError={handleGoogleError}
            />

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-[var(--border-color)]" />
              <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                or with email
              </span>
              <div className="h-px flex-1 bg-[var(--border-color)]" />
            </div>

            {/* Email / Password Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
              {tab === 'signup' && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-secondary)]"
                  >
                    Full name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                    <Input
                      id="auth-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Elena Vance"
                      className={`pl-9 ${nameError ? 'border-[#EF4444]' : ''}`}
                    />
                  </div>
                  {nameError && (
                    <p className="mt-1 text-[11.5px] text-[#EF4444]">
                      Enter your full name (at least 2 characters).
                    </p>
                  )}
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-secondary)]"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                  <Input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={`pl-9 ${emailError ? 'border-[#EF4444]' : ''}`}
                  />
                </div>
                {emailError && (
                  <p className="mt-1 text-[11.5px] text-[#EF4444]">
                    Please enter a valid email address.
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-secondary)]"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                  <Input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={tab === 'signin' ? 'current-password' : 'new-password'}
                    value={password}
                    onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={tab === 'signin' ? 'Enter your password' : 'Create a strong password'}
                    className="pl-9 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {/* Live password strength & strict rules on Sign Up */}
                {tab === 'signup' && password.length > 0 && (
                  <div className="mt-2.5 space-y-2 rounded-[10px] border border-[var(--border-color)] bg-[var(--bg-elevated)]/50 p-3">
                    <div className="flex items-center justify-between text-[11.5px]">
                      <span className="font-medium text-[var(--text-secondary)]">
                        Password strength
                      </span>
                      <span className="font-semibold text-[var(--text-primary)]">
                        {passwordValidation.label}
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-1">
                      {[0, 1, 2, 3, 4].map((idx) => (
                        <div
                          key={idx}
                          className={`h-1.5 rounded-full transition-colors ${
                            idx < passwordValidation.score
                              ? strengthColors[passwordValidation.score]
                              : 'bg-[var(--border-color)]'
                          }`}
                        />
                      ))}
                    </div>
                    <ul className="space-y-1 pt-0.5">
                      {passwordValidation.rules.map((rule) => (
                        <li
                          key={rule.id}
                          className={`flex items-center gap-1.5 text-[11.5px] ${
                            rule.passed ? 'text-[#16A34A]' : 'text-[var(--text-muted)]'
                          }`}
                        >
                          <Check className={`h-3 w-3 shrink-0 ${rule.passed ? 'opacity-100' : 'opacity-35'}`} />
                          <span>{rule.label}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {tab === 'signup' && (
                <div>
                  <label
                    htmlFor="auth-confirm-password"
                    className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-secondary)]"
                  >
                    Confirm password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                    <Input
                      id="auth-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onBlur={() => setTouched((t) => ({ ...t, confirmPassword: true }))}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      className={`pl-9 pr-10 ${confirmError ? 'border-[#EF4444]' : ''}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {confirmError && (
                    <p className="mt-1 text-[11.5px] text-[#EF4444]">Passwords do not match.</p>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between pt-0.5">
                <label className="inline-flex items-center gap-2 text-[12.5px] text-[var(--text-secondary)] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-[var(--border-color)] text-[#2563EB] focus:ring-[#2563EB]/30"
                  />
                  Keep me signed in (7 days)
                </label>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={submitting || (tab === 'signin' && lockSeconds > 0)}
                className="w-full"
              >
                {submitting
                  ? 'Verifying...'
                  : tab === 'signin' && lockSeconds > 0
                  ? `Locked (${lockSeconds}s)`
                  : tab === 'signin'
                  ? 'Sign in securely'
                  : 'Create account & sign in'}
                {!submitting && lockSeconds === 0 && <ArrowRight className="h-4 w-4" />}
              </Button>
            </form>

            {/* Security disclosure */}
            <div className="flex items-start gap-2 rounded-[10px] bg-[var(--bg-elevated)]/70 px-3 py-2.5 text-[11.5px] text-[var(--text-secondary)]">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
              <span>
                Passwords are salted and hashed with PBKDF2-SHA256 via Web Crypto API and sessions expire automatically. Note: true cryptographic JWT signature verification and email delivery require a backend server (or Supabase/Firebase Auth).
              </span>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
};
