'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Sparkles, ArrowRight, ScanLine, TrendingUp, Target, HeartPulse, Wallet,
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center p-6 md:p-12 lg:p-16 relative overflow-hidden">
      {/* Background radial gradient glow */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 h-[600px] w-[600px] rounded-full bg-emerald-500/5 blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 h-[700px] w-[700px] rounded-full bg-emerald-600/4 blur-[150px]" />
      </div>

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center z-10 relative">
        
        {/* Left Side: Brand Marketing & CTAs */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Logo Animation */}
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg shadow-emerald-500/25">
              <Sparkles className="h-5 w-5 text-white" strokeWidth={2} />
            </div>
            <span className="text-lg font-bold text-[var(--text-primary)] tracking-tight">
              SmartExpense <span className="text-emerald-400">AI</span>
            </span>
          </motion.div>

          {/* Heading and Subtitle Animation */}
          <div className="space-y-4">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
              className="text-4xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl leading-tight"
            >
              Smarter Spending,<br />
              <span className="text-emerald-400">Better Future</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
              className="text-[var(--text-secondary)] text-sm sm:text-base md:text-lg leading-relaxed max-w-lg"
            >
              Your AI-powered copilot for tracking expenses, scanning receipts, and achieving your goals.
            </motion.p>
          </div>

          {/* Spaced and Resized CTA section */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.55 }}
            className="flex flex-col items-start gap-4 pt-4 pb-6"
          >
            {/* Primary CTA on its own row */}
            <Link href="/login">
              <motion.button
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.98 }}
                className="w-[240px] h-[54px] flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all cursor-pointer shrink-0"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </motion.button>
            </Link>

            {/* Secondary CTA below it */}
            <Link href="/dashboard">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer pl-2 py-1"
              >
                Explore Features
              </motion.button>
            </Link>
          </motion.div>

          {/* Feature List Animation */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.7 }}
            className="space-y-5 pt-4"
          >
            {[
              { title: 'AI Receipt Scanner', desc: 'Scan receipts and extract expenses instantly', icon: ScanLine },
              { title: 'Smart Insights', desc: 'Understand your spending with AI analytics', icon: TrendingUp },
              { title: 'Budget Goals', desc: 'Set goals and stay on track effortlessly', icon: Target },
              { title: 'Financial Health', desc: 'Track your financial health score', icon: HeartPulse },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/15">
                  <item.icon className="h-5 w-5 text-emerald-400" strokeWidth={1.8} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{item.title}</h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </motion.div>

          {/* Social Proof Container */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.8 }}
            className="flex items-center gap-6 p-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] max-w-md"
          >
            <div className="flex -space-x-3 shrink-0">
              {[
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=100&q=80',
                'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&h=100&q=80',
                'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&h=100&q=80',
              ].map((url, index) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={index}
                  src={url}
                  alt={`User avatar ${index + 1}`}
                  className="h-8 w-8 rounded-full border-2 border-[var(--bg-primary)] object-cover"
                />
              ))}
            </div>
            <div className="border-r border-white/[0.06] pr-6 shrink-0">
              <p className="text-sm font-bold text-emerald-400">50K+</p>
              <p className="text-[10px] text-[var(--text-secondary)]">Happy users</p>
            </div>
            <div>
              <div className="flex gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className="text-xs">★</span>
                ))}
              </div>
              <p className="text-[10px] text-[var(--text-secondary)] mt-0.5">4.9/5 Rating</p>
            </div>
          </motion.div>
        </div>

        {/* Right Side: Floating Widgets Column */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.85 }}
          className="lg:col-span-5 flex flex-col gap-6 relative select-none items-center justify-center"
        >
          
          {/* Monthly Overview Card */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="rounded-2xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-md p-5 shadow-2xl relative z-10 w-72"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">Monthly Overview</span>
              <span className="text-[var(--text-tertiary)] text-xs">•••</span>
            </div>
            <p className="text-[10px] text-[var(--text-secondary)] mb-1">Total Spent</p>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-bold text-[var(--text-primary)]">$1,865</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                ↓ 8%
                <span className="text-[8px] text-[var(--text-secondary)] font-normal ml-0.5">vs last month</span>
              </span>
            </div>
            {/* Line chart path */}
            <svg className="w-full h-12 mt-4 text-emerald-400" viewBox="0 0 100 30" fill="none">
              <path d="M0 25 C 20 25, 30 10, 50 15 C 70 20, 80 5, 100 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M0 25 C 20 25, 30 10, 50 15 C 70 20, 80 5, 100 8 L 100 30 L 0 30 Z" fill="rgba(52, 211, 153, 0.05)" />
            </svg>
          </motion.div>

          {/* Bottom Row of Cards */}
          <div className="flex gap-4">
            {/* Budget Left Card */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="rounded-2xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-md p-4 shadow-2xl w-36"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-semibold text-[var(--text-secondary)]">Budget Left</span>
                <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500/10">
                  <Wallet className="h-3.5 w-3.5 text-emerald-400" />
                </div>
              </div>
              <p className="text-lg font-bold text-[var(--text-primary)]">$1,135</p>
              <p className="text-[9px] text-[var(--text-secondary)] mt-1">45% of budget</p>
            </motion.div>

            {/* Health Score Card */}
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              className="rounded-2xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-md p-4 shadow-2xl w-36 flex flex-col items-center justify-center text-center"
            >
              <span className="text-[10px] font-semibold text-[var(--text-secondary)] mb-2 self-start">Health Score</span>
              <div className="relative inline-flex items-center justify-center">
                <svg width="60" height="60" className="-rotate-90">
                  <circle cx="30" cy="30" r="26" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="4" />
                  <circle cx="30" cy="30" r="26" fill="none" stroke="#34d399" strokeWidth="4" strokeDasharray="163" strokeDashoffset="40" strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-base font-bold text-emerald-400">76</span>
                  <span className="text-[8px] text-[var(--text-secondary)]">Good</span>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
