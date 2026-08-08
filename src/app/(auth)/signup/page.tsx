'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Sparkles, Mail, Lock, Eye, EyeOff, User, ArrowRight,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { OAuthButtons } from '@/components/auth/oauth-buttons';

export default function SignupPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
        },
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setIsLoading(false);
      return;
    }

    // In Supabase, if email confirmation is enabled, it returns user but session is null.
    // Let's check if session exists.
    if (data.session) {
      router.push('/dashboard');
    } else {
      setSuccess('Account created! Please check your email to verify your address.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background radial gradient glow */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-emerald-500/5 blur-[120px]" />
      </div>

      {/* 24px spacing between Logo and Card */}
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

        {/* Centered Glassmorphism Card (p-10 padding) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full rounded-2xl border border-white/[0.08] bg-white/[0.02] backdrop-blur-xl p-10 shadow-2xl"
        >
          {/* Header with 24px space between title and subtitle */}
          <h2 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight mb-[24px]">
            Create your account
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mb-[24px]">
            Start managing your finances with AI
          </p>

          {/* Success or Error messages */}
          {error && (
            <div className="mb-[24px] p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-[24px] p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col">
            {/* Input 1: Full Name */}
            <div className="flex flex-col gap-2.5">
              <label htmlFor="name" className="block text-xs font-semibold text-[var(--text-secondary)]">
                Full Name
              </label>
              <div className="relative flex items-center">
                <User 
                  className="absolute left-4 h-5 w-5 text-[var(--text-tertiary)] pointer-events-none z-10" 
                  style={{ top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Johnson"
                  className="w-full rounded-xl border border-white/[0.06] bg-white/[0.03] py-3.5 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] transition-colors focus:border-emerald-500/50 focus:bg-white/[0.04] focus:outline-none"
                  style={{ paddingLeft: '3.25rem' }}
                />
              </div>
            </div>

            {/* Input 2: Email (18px vertical spacing between inputs) */}
            <div className="flex flex-col gap-2.5 mt-[18px]">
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

            {/* Input 3: Password (18px vertical spacing between inputs) */}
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
                  placeholder="Min. 8 characters"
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

            {/* Terms of Service Link - 18px below password input */}
            <p className="text-xs text-[var(--text-tertiary)] leading-relaxed mt-[18px]">
              By creating an account, you agree to our{' '}
              <span className="text-emerald-400 cursor-pointer font-medium hover:text-emerald-300 transition-colors">Terms of Service</span> and{' '}
              <span className="text-emerald-400 cursor-pointer font-medium hover:text-emerald-300 transition-colors">Privacy Policy</span>.
            </p>

            {/* Submit Button - 24px space from previous block */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 py-4 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-60 hover:shadow-emerald-500/30 cursor-pointer mt-[24px]"
            >
              {isLoading ? (
                <div className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              ) : (
                <>
                  Create Account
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

          {/* Bottom Link - 24px space from button */}
          <p className="mt-[24px] text-center text-sm text-[var(--text-secondary)]">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-emerald-400 hover:text-emerald-300 transition-colors">
              Sign in
            </Link>
          </p>

          {/* Security details - 20px space below Sign up/in link */}
          <div className="mt-[20px] flex items-center justify-center gap-2 text-[10px] text-[var(--text-tertiary)] select-none">
            <svg className="h-3.5 w-3.5 text-[var(--text-tertiary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <span>Your data is secure and encrypted</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
