'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Sparkles, Mail, Lock, Eye, EyeOff, ArrowRight, Phone,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { OAuthButtons } from '@/components/auth/oauth-buttons';
import { guestStore } from '@/lib/guest-store';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<'email' | 'mobile'>('email');
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  const handleTryDemo = () => {
    guestStore.setGuestMode(true);
    router.push('/dashboard');
  };

  useEffect(() => {
    const errorParam = searchParams?.get('error');
    if (errorParam) {
      setError(errorParam);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    if (tab === 'mobile') {
      setError('Mobile OTP login is coming soon. Please use email and password.');
      setIsLoading(false);
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setError(signInError.message);
      setIsLoading(false);
      return;
    }

    router.push('/dashboard');
  };


  return (
    <div className="w-full max-w-[480px] z-10 relative flex flex-col gap-[24px]">
      {/* Centered Brand Logo */}
      <div className="flex flex-col items-center justify-center">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg shadow-emerald-500/25">
            <Sparkles className="h-5 w-5 text-white" strokeWidth={2} />
          </div>
          <span className="text-lg font-bold text-[var(--text-primary)] tracking-tight">
            SmartExpense <span className="text-emerald-400">AI</span>
          </span>
        </Link>
      </div>

      {/* Centered Glassmorphism Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full rounded-2xl border border-white/[0.08] bg-white/[0.02] backdrop-blur-xl p-10 shadow-2xl"
      >
        {/* Header */}
        <h2 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight mb-[24px]">
          Welcome back
        </h2>
        <p className="text-xs text-[var(--text-secondary)] mb-[24px]">
          Sign in to continue to your account
        </p>

        {/* Error message */}
        {error && (
          <div className="mb-[24px] p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400">
            {error}
          </div>
        )}

        {/* Email / Mobile Tabs */}
        <div className="flex gap-6 border-b border-white/[0.06] mb-[18px]">
          <button
            type="button"
            onClick={() => setTab('email')}
            className={`pb-2.5 text-sm font-semibold tracking-wide relative cursor-pointer ${
              tab === 'email' ? 'text-emerald-400 font-bold' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Email
            {tab === 'email' && (
              <motion.div
                layoutId="tab-underline"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-400"
                transition={{ type: 'spring', stiffness: 500, damping: 35 }}
              />
            )}
          </button>
          <button
            type="button"
            onClick={() => setTab('mobile')}
            className={`pb-2.5 text-sm font-semibold tracking-wide relative cursor-pointer ${
              tab === 'mobile' ? 'text-emerald-400 font-bold' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Mobile
            {tab === 'mobile' && (
              <motion.div
                layoutId="tab-underline"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-400"
                transition={{ type: 'spring', stiffness: 500, damping: 35 }}
              />
            )}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col">
          {/* Input 1: Email or Mobile */}
          {tab === 'email' ? (
            <div className="flex flex-col gap-2.5">
              <label htmlFor="email" className="block text-xs font-semibold text-[var(--text-secondary)]">
                Email address
              </label>
              <div className="relative flex items-center">
                <Mail 
                  className="absolute left-4 h-5 w-5 text-[var(--text-tertiary)] pointer-events-none z-10" 
                  style={{ top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/[0.06] bg-white/[0.03] py-3.5 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] transition-colors focus:border-emerald-500/50 focus:bg-white/[0.04] focus:outline-none"
                  style={{ paddingLeft: '3.25rem' }}
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              <label htmlFor="mobile" className="block text-xs font-semibold text-[var(--text-secondary)]">
                Mobile number
              </label>
              <div className="relative flex items-center">
                <Phone 
                  className="absolute left-4 h-5 w-5 text-[var(--text-tertiary)] pointer-events-none z-10" 
                  style={{ top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  id="mobile"
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="Enter mobile number"
                  className="w-full rounded-xl border border-white/[0.06] bg-white/[0.03] py-3.5 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] transition-colors focus:border-emerald-500/50 focus:bg-white/[0.04] focus:outline-none"
                  style={{ paddingLeft: '3.25rem' }}
                />
              </div>
            </div>
          )}

          {/* Input 2: Password */}
          <div className="flex flex-col gap-2.5 mt-[18px]">
            <label htmlFor="password" className="block text-xs font-semibold text-[var(--text-secondary)]">
              Password
            </label>
            <div className="relative flex items-center">
              <Lock 
                className="absolute left-4 h-5 w-5 text-[var(--text-tertiary)] pointer-events-none z-10" 
                style={{ top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-white/[0.06] bg-white/[0.03] py-3.5 pr-12 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] transition-colors focus:border-emerald-500/50 focus:bg-white/[0.04] focus:outline-none"
                style={{ paddingLeft: '3.25rem' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors cursor-pointer flex items-center justify-center"
                style={{ top: '50%', transform: 'translateY(-50%)' }}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Forgot password link */}
          <div className="flex justify-end mt-[10px]">
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              Forgot password?
            </Link>
          </div>

          {/* Submit Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isLoading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 py-4 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-60 hover:shadow-emerald-500/30 cursor-pointer mt-[14px]"
          >
            {isLoading ? (
              <div className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
            ) : (
              <>
                Sign In
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </motion.button>
        </form>

        <OAuthButtons 
          isLoading={isLoading} 
          onLoadingChange={setIsLoading} 
          onError={setError} 
        />

        {/* Guest / Demo Mode */}
        <div className="mt-[20px] flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-white/[0.06]" />
            <span className="text-xs text-[var(--text-tertiary)]">or</span>
            <div className="h-px flex-1 bg-white/[0.06]" />
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={handleTryDemo}
            disabled={isLoading}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.04] py-3.5 text-sm font-semibold text-emerald-400 hover:bg-emerald-500/10 transition-all cursor-pointer"
          >
            Try Demo Mode
            <Sparkles className="h-4 w-4 text-emerald-400" />
          </motion.button>
        </div>

        {/* Bottom links */}
        <p className="mt-[24px] text-center text-sm text-[var(--text-secondary)]">
          Don&apos;t have an account?{' '}
          <Link href="/signup" className="font-semibold text-emerald-400 hover:text-emerald-300 transition-colors">
            Sign up
          </Link>
        </p>

        {/* Security text */}
        <div className="mt-[20px] flex items-center justify-center gap-2 text-[10px] text-[var(--text-tertiary)] select-none">
          <svg className="h-3.5 w-3.5 text-[var(--text-tertiary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          <span>Your data is secure and encrypted</span>
        </div>
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background radial gradient glow */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-emerald-500/5 blur-[120px]" />
      </div>

      <Suspense fallback={
        <div className="w-full max-w-[480px] z-10 relative flex flex-col items-center justify-center p-12">
          <div className="h-10 w-10 rounded-full border-2 border-emerald-500/30 border-t-emerald-500 animate-spin" />
        </div>
      }>
        <LoginForm />
      </Suspense>
    </div>
  );
}
