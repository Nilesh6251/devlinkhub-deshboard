import React, { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { m, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Github,
  Loader2,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { DevLinkLogo } from '@/components/ui/DevLinkLogo';
import { Input } from '@/components/ui/Input';
import { MotionPage } from '@/components/motion';
import { DASHBOARD_CONFIG } from '@/data/config';
import { useAppStore } from '@/store/useAppStore';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/lib/utils';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().optional(),
  rememberMe: z.boolean().optional(),
});

const signupSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name'),
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

const forgotSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  name: z.string().optional(),
  password: z.string().optional(),
  rememberMe: z.boolean().optional(),
});

const verifySchema = z.object({
  email: z.string().optional(),
  password: z.string().optional(),
  name: z.string().optional(),
  rememberMe: z.boolean().optional(),
});

interface AuthFormValues {
  name?: string;
  email?: string;
  password?: string;
  rememberMe?: boolean;
}

interface AuthPageProps {
  mode: 'login' | 'signup' | 'forgot' | 'verify';
}

const GoogleIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    aria-hidden="true"
    width={20}
    height={20}
    viewBox="0 0 24 24"
    className={cn('block h-5 w-5 shrink-0 flex-none', className)}
  >
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
    />
  </svg>
);

export const AuthPage: React.FC<AuthPageProps> = ({ mode }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const loginSession = useAppStore((s) => s.loginSession);
  const shouldReduceMotion = useReducedMotion();

  const searchParams = new URLSearchParams(location.search);
  const rawRedirect = searchParams.get('redirect');
  const signupRole = searchParams.get('role');
  const fromState = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
  const isSafeAppRedirect = (target: string | null | undefined): target is string =>
    Boolean(
      target &&
        target.startsWith('/') &&
        !target.startsWith('//') &&
        !target.startsWith('/login') &&
        !target.startsWith('/signup') &&
        !target.startsWith('/forgot-password') &&
        !target.startsWith('/verify-email')
    );
  const redirectTarget = isSafeAppRedirect(rawRedirect)
    ? rawRedirect
    : isSafeAppRedirect(fromState)
      ? fromState
      : '/app';

  usePageMeta(
    mode === 'login'
      ? 'Log in — DevLinkHub'
      : mode === 'signup'
        ? 'Create account — DevLinkHub'
        : mode === 'forgot'
          ? 'Reset password — DevLinkHub'
          : 'Verify email — DevLinkHub',
    'Sign in or create a DevLinkHub account to join hackathons, match teammates, and organize events.'
  );

  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const emailInputRef = useRef<HTMLInputElement | null>(null);

  const schema =
    mode === 'login'
      ? loginSchema
      : mode === 'signup'
        ? signupSchema
        : mode === 'forgot'
          ? forgotSchema
          : verifySchema;

  const form = useForm<AuthFormValues>({
    resolver: zodResolver(schema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      password: '',
      rememberMe: true,
    },
  });

  useEffect(() => {
    setAuthError(null);
    setShowPassword(false);
    form.reset({
      name: '',
      email: '',
      password: '',
      rememberMe: true,
    });
    if (mode !== 'verify' && typeof window !== 'undefined' && window.innerWidth >= 1024) {
      const id = window.setTimeout(() => {
        emailInputRef.current?.focus();
      }, 40);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [mode, form]);

  const emailValue = form.watch('email') ?? '';
  const rememberMe = Boolean(form.watch('rememberMe'));
  const emailLooksValid =
    emailValue.trim().length > 0 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue.trim()) &&
    !form.formState.errors.email;

  const triggerShake = (message?: string) => {
    if (message) setAuthError(message);
    setShakeKey((k) => k + 1);
  };

  const handleCapsLockCheck = (e: React.KeyboardEvent<HTMLInputElement>) => {
    setCapsLockOn(e.getModifierState('CapsLock'));
  };

  const handleOAuth = (provider: 'Google' | 'GitHub') => {
    loginSession();
    toast.success(`Signed in with ${provider}`);
    navigate(mode === 'signup' ? '/onboarding' : redirectTarget, { replace: true });
  };

  const handleDemoLogin = async () => {
    setAuthError(null);
    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 300));
    loginSession(DASHBOARD_CONFIG.ORGANIZER.email);
    setIsSubmitting(false);
    toast.success(`Signed in as demo account (${DASHBOARD_CONFIG.ORGANIZER.name})`);
    navigate(redirectTarget, { replace: true });
  };

  const onSubmit = async (values: AuthFormValues) => {
    setAuthError(null);
    setIsSubmitting(true);

    await new Promise((r) => setTimeout(r, 360));

    if (mode === 'forgot') {
      setIsSubmitting(false);
      toast.success('Password reset link sent to your inbox');
      navigate('/verify-email');
      return;
    }

    if (mode === 'signup') {
      loginSession(values.email?.trim());
      setIsSubmitting(false);
      toast.success('Account created! Let us customize your workspace.');
      navigate('/onboarding');
      return;
    }

    if (mode === 'verify') {
      loginSession();
      setIsSubmitting(false);
      navigate('/onboarding');
      return;
    }

    if (values.password === 'wrongpass') {
      setIsSubmitting(false);
      triggerShake('Invalid email or password. Please check your credentials and try again.');
      return;
    }

    loginSession(values.email?.trim());
    setIsSubmitting(false);
    toast.success('Signed in to DevLinkHub');
    navigate(redirectTarget, { replace: true });
  };

  const onInvalid = () => {
    triggerShake('Please check the highlighted fields below.');
  };

  const emailRegister = form.register('email', {
    setValueAs: (v: string) => (typeof v === 'string' ? v.trim() : v),
    onBlur: (e) => {
      if (e.target.value.trim().length > 0) {
        void form.trigger('email');
      }
    },
  });

  if (isAuthenticated && (mode === 'login' || mode === 'signup')) {
    return <Navigate to={redirectTarget} replace />;
  }

  return (
    <div className="flex min-h-screen flex-col justify-between overflow-x-hidden bg-[#F6F7F9] text-[#0F172A]">
      <div className="mx-auto flex w-full max-w-[448px] flex-1 flex-col justify-center px-5 py-10 sm:px-6">
        <header className="mb-7 flex justify-center">
          <Link
            to="/"
            aria-label="DevLinkHub Home"
            className="inline-flex rounded-xl p-1 transition-transform hover:scale-[1.01] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
          >
            <DevLinkLogo surface="light-wordmark" sizeClass="h-11" />
          </Link>
        </header>

        <main className="w-full">
          <MotionPage key={mode} className="w-full">
            <m.div
              key={shakeKey}
              animate={
                shakeKey > 0 && !shouldReduceMotion
                  ? { x: [0, -8, 8, -6, 6, -3, 3, 0] }
                  : undefined
              }
              transition={{ duration: 0.35 }}
              className="mx-auto w-full rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_14px_34px_-12px_rgba(15,23,42,0.09)] sm:p-8"
            >
              <div className="mb-6 text-center">
                <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.025em] text-slate-900 sm:text-[28px]">
                  {mode === 'login'
                    ? 'Welcome back'
                    : mode === 'signup'
                      ? 'Create your account'
                      : mode === 'forgot'
                        ? 'Reset password'
                        : 'Check your inbox'}
                </h1>
                <p className="mt-2 text-[14.5px] leading-relaxed text-slate-600">
                  {mode === 'login'
                    ? 'Sign in to join hackathons, match squads, or run your event.'
                    : mode === 'signup'
                      ? signupRole === 'organizer'
                        ? 'Launch your DevLinkHub organizer workspace and run your event end to end.'
                        : 'Join DevLinkHub free as a developer or launch an organizer workspace.'
                      : mode === 'forgot'
                        ? 'Enter your email address and we will send reset instructions.'
                        : 'We sent a verification link to your inbox. Continue below once verified.'}
                </p>
              </div>

              {(mode === 'login' || mode === 'signup') && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleOAuth('Google')}
                      className="inline-flex h-10 min-w-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-[13.5px] font-medium text-slate-900 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                    >
                      <GoogleIcon />
                      <span className="truncate">Google</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOAuth('GitHub')}
                      className="inline-flex h-10 min-w-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-[13.5px] font-medium text-slate-900 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                    >
                      <Github
                        aria-hidden="true"
                        width={20}
                        height={20}
                        className="block h-5 w-5 shrink-0 flex-none text-slate-900"
                      />
                      <span className="truncate">GitHub</span>
                    </button>
                  </div>

                  <div className="my-5 flex items-center">
                    <div className="h-px flex-1 bg-slate-200" />
                    <span className="px-3 text-[12px] font-medium text-slate-500">
                      or continue with email
                    </span>
                    <div className="h-px flex-1 bg-slate-200" />
                  </div>
                </>
              )}

              <div aria-live="polite">
                {authError && (
                  <div
                    role="alert"
                    className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-50 px-3.5 py-2.5 text-[13px] font-medium text-rose-700"
                  >
                    <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}
              </div>

              <form
                onSubmit={form.handleSubmit(onSubmit, onInvalid)}
                noValidate
                className="space-y-4"
              >
                {mode === 'signup' && (
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="mb-1.5 block text-[13px] font-medium text-slate-800"
                    >
                      Full name
                    </label>
                    <div className="relative">
                      <User
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      />
                      <Input
                        id="auth-name"
                        type="text"
                        autoComplete="name"
                        placeholder="Enter your full name"
                        aria-invalid={Boolean(form.formState.errors.name)}
                        aria-describedby={form.formState.errors.name ? 'auth-name-err' : undefined}
                        {...form.register('name')}
                        className={cn(
                          'h-11 rounded-xl border-slate-200 bg-white pl-10 pr-3.5 text-[14px] text-slate-900 focus:border-indigo-600 focus:ring-indigo-600/15',
                          form.formState.errors.name &&
                            'border-rose-500 focus:border-rose-500 focus:ring-rose-500/15'
                        )}
                      />
                    </div>
                    {form.formState.errors.name && (
                      <p
                        id="auth-name-err"
                        className="mt-1.5 flex items-center gap-1.5 text-[12.5px] text-rose-600"
                      >
                        <AlertCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                        <span>{form.formState.errors.name.message}</span>
                      </p>
                    )}
                  </div>
                )}

                {mode !== 'verify' && (
                  <div>
                    <label
                      htmlFor="auth-email"
                      className="mb-1.5 block text-[13px] font-medium text-slate-800"
                    >
                      Email address
                    </label>
                    <div className="relative">
                      <Mail
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      />
                      <Input
                        id="auth-email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="you@domain.com"
                        aria-invalid={Boolean(form.formState.errors.email)}
                        aria-describedby={form.formState.errors.email ? 'auth-email-err' : undefined}
                        {...emailRegister}
                        ref={(el) => {
                          emailRegister.ref(el);
                          emailInputRef.current = el;
                        }}
                        className={cn(
                          'h-11 rounded-xl border-slate-200 bg-white pl-10 pr-9 text-[14px] text-slate-900 focus:border-indigo-600 focus:ring-indigo-600/15',
                          form.formState.errors.email &&
                            'border-rose-500 focus:border-rose-500 focus:ring-rose-500/15'
                        )}
                      />
                      {emailLooksValid && (
                        <Check
                          aria-label="Email format valid"
                          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600"
                        />
                      )}
                    </div>
                    {form.formState.errors.email && (
                      <p
                        id="auth-email-err"
                        className="mt-1.5 flex items-center gap-1.5 text-[12.5px] text-rose-600"
                      >
                        <AlertCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                        <span>{form.formState.errors.email.message}</span>
                      </p>
                    )}
                  </div>
                )}

                {(mode === 'login' || mode === 'signup') && (
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="auth-password"
                        className="text-[13px] font-medium text-slate-800"
                      >
                        Password
                      </label>
                      {mode === 'login' && (
                        <Link
                          to="/forgot-password"
                          className="rounded text-[12.5px] font-medium text-indigo-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                        >
                          Forgot password?
                        </Link>
                      )}
                    </div>

                    <div className="relative">
                      <Lock
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      />
                      <Input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                        placeholder="Minimum 6 characters"
                        aria-invalid={Boolean(form.formState.errors.password)}
                        aria-describedby={
                          form.formState.errors.password ? 'auth-password-err' : undefined
                        }
                        onKeyDown={handleCapsLockCheck}
                        onKeyUp={handleCapsLockCheck}
                        {...form.register('password')}
                        className={cn(
                          'h-11 rounded-xl border-slate-200 bg-white pl-10 pr-11 text-[14px] text-slate-900 focus:border-indigo-600 focus:ring-indigo-600/15',
                          form.formState.errors.password &&
                            'border-rose-500 focus:border-rose-500 focus:ring-rose-500/15'
                        )}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                      >
                        {showPassword ? (
                          <EyeOff aria-hidden="true" className="h-4 w-4" />
                        ) : (
                          <Eye aria-hidden="true" className="h-4 w-4" />
                        )}
                      </button>
                    </div>

                    {capsLockOn && (
                      <span className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-amber-50 px-2.5 py-1 text-[12px] font-medium text-amber-700">
                        <AlertCircle aria-hidden="true" className="h-3.5 w-3.5" />
                        Caps Lock is on
                      </span>
                    )}

                    {form.formState.errors.password && (
                      <p
                        id="auth-password-err"
                        className="mt-1.5 flex items-center gap-1.5 text-[12.5px] text-rose-600"
                      >
                        <AlertCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                        <span>{form.formState.errors.password.message}</span>
                      </p>
                    )}
                  </div>
                )}

                {mode === 'login' && (
                  <label className="flex w-fit cursor-pointer items-center gap-2.5 select-none">
                    <input
                      type="checkbox"
                      {...form.register('rememberMe')}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        'inline-flex h-4 w-4 items-center justify-center rounded border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-600 peer-focus-visible:ring-offset-2',
                        rememberMe
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-300 bg-white text-transparent'
                      )}
                    >
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                    <span className="text-[13px] text-slate-700">Keep me signed in</span>
                  </label>
                )}

                {mode === 'verify' && (
                  <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-[13.5px] font-medium text-slate-800">
                    <Mail aria-hidden="true" className="h-4.5 w-4.5 shrink-0 text-indigo-600" />
                    <span>Click below once verified to launch your workspace onboarding.</span>
                  </div>
                )}

                <div className="space-y-2.5 pt-1">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={cn(
                      'group inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-5 text-[14px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2',
                      isSubmitting
                        ? 'cursor-not-allowed bg-slate-200 text-slate-500'
                        : 'bg-[#0F172A] text-white shadow-sm hover:bg-slate-800'
                    )}
                  >
                    {isSubmitting && (
                      <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                    )}
                    <span>
                      {mode === 'login'
                        ? isSubmitting
                          ? 'Logging in...'
                          : 'Log in'
                        : mode === 'signup'
                          ? 'Create account'
                          : mode === 'forgot'
                            ? 'Send reset link'
                            : 'Continue to onboarding'}
                    </span>
                    {!isSubmitting && (
                      <ArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                      />
                    )}
                  </button>

                  {mode === 'login' && (
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleDemoLogin}
                      className="inline-flex h-9 w-full items-center justify-center rounded-xl text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                    >
                      Use demo account (no credentials needed)
                    </button>
                  )}
                </div>
              </form>

              <p className="mt-6 text-center text-[13px] text-slate-600">
                {mode === 'login' ? (
                  <>
                    New to DevLinkHub?{' '}
                    <Link
                      to="/signup"
                      className="font-semibold text-indigo-600 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                    >
                      Create an account
                    </Link>
                  </>
                ) : (
                  <>
                    Already have an account?{' '}
                    <Link
                      to="/login"
                      className="font-semibold text-indigo-600 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                    >
                      Log in
                    </Link>
                  </>
                )}
              </p>
            </m.div>
          </MotionPage>
        </main>
      </div>

      <footer className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-3 px-6 pb-8 text-[12.5px] font-medium text-slate-500 lg:px-10">
        <span>© 2026 DevLinkHub</span>
        <div className="flex items-center gap-5">
          <Link to="/privacy" className="hover:text-slate-900 hover:underline">
            Privacy
          </Link>
          <Link to="/terms" className="hover:text-slate-900 hover:underline">
            Terms
          </Link>
        </div>
      </footer>
    </div>
  );
};
