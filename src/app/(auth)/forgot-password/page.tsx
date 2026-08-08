'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Sparkles, Mail, ArrowLeft, CheckCircle2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const redirectUrl = `${window.location.origin}/login`;

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: redirectUrl,
    });

    if (resetError) {
      setError(resetError.message);
      setIsLoading(false);
      return;
    }

    setIsLoading(false);
    setIsSent(true);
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
          {error && (
            <div className="mb-[24px] p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400">
              {error}
            </div>
          )}

          {!isSent ? (
            <>
              {/* Header with 24px spacing between title and subtitle */}
              <h2 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight mb-[24px]">
                Reset password
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mb-[24px]">
                Enter your email and we&apos;ll send you a reset link
              </p>

              <form onSubmit={handleSubmit} className="flex flex-col">
                {/* Email with 24px space to button */}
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

                {/* Submit Button - 24px space from email input field */}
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
                    'Send Reset Link'
                  )}
                </motion.button>
              </form>
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15">
                <CheckCircle2 className="h-7 w-7 text-emerald-400" />
              </div>
              <h2 className="text-xl font-bold text-[var(--text-primary)] mb-2">Check your email</h2>
              <p className="text-sm text-[var(--text-secondary)] mb-6 leading-relaxed">
                We&apos;ve sent a password reset link to <span className="text-emerald-400 font-medium">{email}</span>
              </p>
              <button
                type="button"
                onClick={() => setIsSent(false)}
                className="text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
              >
                Didn&apos;t receive it? Try again
              </button>
            </motion.div>
          )}

          {/* Bottom link - 24px spacing from button or status window */}
          <div className="mt-[24px] text-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to sign in
            </Link>
          </div>

          {/* Security details - 20px space below back link */}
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
