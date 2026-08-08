'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  Wallet, PiggyBank, BarChart3,
  ScanLine, ArrowRight, Sparkles,
  Receipt as ReceiptIcon, Bot
} from 'lucide-react';
import { PageTransition, StaggerContainer, StaggerItem } from '@/components/page-transition';
import { MetricCard } from '@/components/cards/metric-card';
import { ChartCard } from '@/components/cards/chart-card';
import { ReceiptCardCompact } from '@/components/cards/receipt-card';
import { CategoryChart } from '@/components/charts/category-chart';
import { getGreeting, getCurrencySymbol } from '@/lib/utils';
import { CATEGORIES } from '@/lib/constants';
import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';
import type { Receipt } from '@/types';
import { guestStore } from '@/lib/guest-store';

export default function DashboardPage() {
  const greeting = getGreeting();
  const [userName, setUserName] = useState('...');
  const [userCurrency, setUserCurrency] = useState('INR');
  const [recentReceipts, setRecentReceipts] = useState<Receipt[]>([]);
  
  const [metrics, setMetrics] = useState<{
    monthlySpending: number;
    monthlyBudget: number | null;
    budgetLeft: number | null;
  }>({
    monthlySpending: 0,
    monthlyBudget: null,
    budgetLeft: null,
  });
  
  const [chartData, setChartData] = useState<{
    category: any[];
  }>({
    category: []
  });
  
  useEffect(() => {
    let channel: any = null;
    let isMounted = true;
    const isGuest = guestStore.isGuestMode();

    async function loadGuestData() {
      const profile = guestStore.getGuestProfile();
      let loadedBudget: number | null = null;
      if (profile) {
        setUserName(profile.full_name?.split(' ')[0] || 'Guest');
        setUserCurrency(profile.currency || 'INR');
        if (profile.monthly_budget !== null && profile.monthly_budget !== undefined) {
          loadedBudget = Number(profile.monthly_budget);
        }
      } else {
        setUserName('Guest');
        setUserCurrency('INR');
      }

      const localReceipts = guestStore.getGuestReceipts();
      const receipts = localReceipts.map((r: any) => ({
        id: r.id,
        merchant: r.merchant || 'Unknown',
        amount: Number(r.amount) || 0,
        date: r.date || new Date().toISOString().split('T')[0],
        category: r.category || 'other',
        paymentMethod: r.paymentMethod || 'Unknown',
        status: r.status || 'processed',
        imageUrl: r.imageUrl || undefined,
        items: r.items || []
      }));

      if (isMounted) setRecentReceipts(receipts.slice(0, 5));

      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();

      let currentMonthSpending = 0;
      const categoryTotals: Record<string, number> = {};

      receipts.forEach(r => {
         const [yearStr, monthStr] = r.date.split('-');
         const rMonth = parseInt(monthStr, 10) - 1;
         const rYear = parseInt(yearStr, 10);
         
         if (rMonth === currentMonth && rYear === currentYear) {
            currentMonthSpending += r.amount;
            categoryTotals[r.category] = (categoryTotals[r.category] || 0) + r.amount;
         }
      });

      let remaining: number | null = null;
      if (loadedBudget !== null) {
        remaining = loadedBudget - currentMonthSpending;
      }

      if (isMounted) {
        setMetrics({
           monthlySpending: currentMonthSpending,
           monthlyBudget: loadedBudget,
           budgetLeft: remaining,
        });
      }

      const categoryChartData = Object.entries(categoryTotals).map(([cat, amount]) => {
         const catDef = (CATEGORIES as any)[cat] || CATEGORIES['other'];
         return {
            category: catDef.label,
            amount: Math.round(amount),
            color: catDef.color,
            percentage: currentMonthSpending > 0 ? Math.round((amount / currentMonthSpending) * 100) : 0
         };
      }).sort((a, b) => b.amount - a.amount);

      if (isMounted) {
        setChartData({
           category: categoryChartData
        });
      }
    }

    async function loadDashboardData() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        // Fetch profile
        const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
        let loadedBudget: number | null = null;
        if (profile) {
          setUserName(profile.full_name?.split(' ')[0] || user.email?.split('@')[0] || 'User');
          setUserCurrency(profile.currency || 'INR');
          if (profile.monthly_budget !== null && profile.monthly_budget !== undefined) {
            loadedBudget = Number(profile.monthly_budget);
          }
        } else {
          setUserName(user.email?.split('@')[0] || 'User');
          setUserCurrency('INR');
        }

        // Fetch receipts
        const { data: receiptsData } = await supabase
          .from('receipts')
          .select('*')
          .eq('user_id', user.id)
          .order('receipt_date', { ascending: false });

        if (receiptsData) {
          const receipts = receiptsData.map(r => ({
            id: r.id,
            merchant: r.merchant || 'Unknown',
            amount: Number(r.total_amount) || 0,
            date: r.receipt_date || new Date().toISOString().split('T')[0],
            category: (r.category as any) || 'other',
            paymentMethod: r.payment_method || 'Unknown',
            status: (r.status as any) || 'pending',
            imageUrl: r.image_url || undefined,
            items: []
          }));
          
          if (isMounted) setRecentReceipts(receipts.slice(0, 5));

          const now = new Date();
          const currentMonth = now.getMonth();
          const currentYear = now.getFullYear();

          let currentMonthSpending = 0;
          const categoryTotals: Record<string, number> = {};
          
          receipts.forEach(r => {
             const [yearStr, monthStr] = r.date.split('-');
             const rMonth = parseInt(monthStr, 10) - 1;
             const rYear = parseInt(yearStr, 10);
             
             if (rMonth === currentMonth && rYear === currentYear) {
                currentMonthSpending += r.amount;
                categoryTotals[r.category] = (categoryTotals[r.category] || 0) + r.amount;
             }
          });

          let remaining: number | null = null;
          if (loadedBudget !== null) {
            remaining = loadedBudget - currentMonthSpending;
          }

          if (isMounted) {
            setMetrics({
               monthlySpending: currentMonthSpending,
               monthlyBudget: loadedBudget,
               budgetLeft: remaining,
            });
          }

          const categoryChartData = Object.entries(categoryTotals).map(([cat, amount]) => {
             const catDef = (CATEGORIES as any)[cat] || CATEGORIES['other'];
             return {
                category: catDef.label,
                amount: Math.round(amount),
                color: catDef.color,
                percentage: currentMonthSpending > 0 ? Math.round((amount / currentMonthSpending) * 100) : 0
             };
          }).sort((a, b) => b.amount - a.amount);

          if (isMounted) {
            setChartData({
               category: categoryChartData
            });
          }
        }
      }
    }

    async function setupRealtime() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!isMounted || !user) return;

      channel = supabase
        .channel('dashboard-all-changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'receipts',
            filter: `user_id=eq.${user.id}`,
          },
          () => {
            if (isMounted) {
              loadDashboardData();
            }
          }
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'profiles',
            filter: `id=eq.${user.id}`,
          },
          () => {
            if (isMounted) {
              loadDashboardData();
            }
          }
        )
        .subscribe();
    }

    if (isGuest) {
      loadGuestData();
    } else {
      loadDashboardData();
      setupRealtime();
    }

    return () => {
      isMounted = false;
      if (channel) {
        const supabase = createClient();
        supabase.removeChannel(channel);
      }
    };
  }, []);

  return (
    <PageTransition>
      {/* Welcome Section */}
      <div className="mb-8">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 mb-1"
        >
          <Sparkles className="h-4 w-4 text-emerald-400" />
          <span className="text-xs font-medium text-emerald-400 tracking-wide uppercase">
            AI Financial Copilot
          </span>
        </motion.div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight sm:text-3xl">
          {greeting}, {userName}
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Here&apos;s your financial overview for the current month
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <Link href="/scan">
          <motion.div
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center justify-between rounded-xl border border-white/[0.04] bg-white/[0.02] p-5 transition-colors hover:bg-white/[0.05] cursor-pointer h-full"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 shrink-0">
                <ScanLine className="h-5 w-5 text-emerald-400" strokeWidth={1.8} />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  Scan Receipt
                </span>
                <span className="text-xs text-[var(--text-tertiary)] mt-0.5">
                  Capture and analyze a receipt
                </span>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-[var(--text-tertiary)] shrink-0" />
          </motion.div>
        </Link>

        <Link href="/profile">
          <motion.div
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center justify-between rounded-xl border border-white/[0.04] bg-white/[0.02] p-5 transition-colors hover:bg-white/[0.05] cursor-pointer h-full"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 shrink-0">
                <Wallet className="h-5 w-5 text-blue-400" strokeWidth={1.8} />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  Set Budget
                </span>
                <span className="text-xs text-[var(--text-tertiary)] mt-0.5">
                  Manage your monthly budget
                </span>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-[var(--text-tertiary)] shrink-0" />
          </motion.div>
        </Link>

        <Link href="/receipts">
          <motion.div
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center justify-between rounded-xl border border-white/[0.04] bg-white/[0.02] p-5 transition-colors hover:bg-white/[0.05] cursor-pointer h-full"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/10 shrink-0">
                <ReceiptIcon className="h-5 w-5 text-purple-400" strokeWidth={1.8} />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  View Receipts
                </span>
                <span className="text-xs text-[var(--text-tertiary)] mt-0.5">
                  Browse your expenses
                </span>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-[var(--text-tertiary)] shrink-0" />
          </motion.div>
        </Link>

        <Link href="/chat">
          <motion.div
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center justify-between rounded-xl border border-white/[0.04] bg-white/[0.02] p-5 transition-colors hover:bg-white/[0.05] cursor-pointer h-full"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 shrink-0">
                <Bot className="h-5 w-5 text-amber-400" strokeWidth={1.8} />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  Ask AI
                </span>
                <span className="text-xs text-[var(--text-tertiary)] mt-0.5">
                  Get answers about your spending
                </span>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-[var(--text-tertiary)] shrink-0" />
          </motion.div>
        </Link>
      </div>

      {/* Metric Cards */}
      <StaggerContainer className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-8">
        <StaggerItem>
          <MetricCard
            label="Monthly Spending"
            value={metrics.monthlySpending}
            prefix={getCurrencySymbol(userCurrency)}
            icon={Wallet}
            iconColor="#34d399"
            iconBgColor="rgba(52, 211, 153, 0.12)"
          />
        </StaggerItem>

        {metrics.monthlyBudget !== null ? (
          <>
            <StaggerItem>
              <MetricCard
                label="Monthly Budget"
                value={metrics.monthlyBudget}
                prefix={getCurrencySymbol(userCurrency)}
                icon={BarChart3}
                iconColor="#fbbf24"
                iconBgColor="rgba(251, 191, 36, 0.12)"
              />
            </StaggerItem>
            <StaggerItem>
              <MetricCard
                label="Budget Left"
                value={metrics.budgetLeft}
                prefix={getCurrencySymbol(userCurrency)}
                icon={PiggyBank}
                iconColor="#60a5fa"
                iconBgColor="rgba(96, 165, 250, 0.12)"
              />
            </StaggerItem>

            {/* Budget Progress Bar */}
            <StaggerItem className="col-span-1 sm:col-span-2 lg:col-span-3">
              <div className="card-base p-6">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Budget Progress</span>
                  <span className="text-xs font-bold text-[var(--text-primary)]">
                    {Math.round((metrics.monthlySpending / metrics.monthlyBudget) * 100)}%
                  </span>
                </div>
                <div className="h-3 w-full bg-white/[0.04] rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      (metrics.monthlySpending / metrics.monthlyBudget) > 1 
                        ? 'bg-red-500' 
                        : 'bg-gradient-to-r from-emerald-500 to-emerald-400'
                    }`}
                    style={{ width: `${Math.min(100, Math.round((metrics.monthlySpending / metrics.monthlyBudget) * 100))}%` }}
                  />
                </div>
              </div>
            </StaggerItem>
          </>
        ) : (
          <StaggerItem className="sm:col-span-1 lg:col-span-2">
            <div className="card-base h-full flex flex-col sm:flex-row items-center justify-between gap-4 p-6 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/[0.02] to-transparent pointer-events-none" />
              <div className="relative z-10 text-center sm:text-left">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Monthly Budget</h3>
                <p className="text-xs text-[var(--text-secondary)] mt-1">Track your remaining allowance by setting a target.</p>
              </div>
              <Link href="/profile" className="relative z-10 w-full sm:w-auto">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full sm:w-auto rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-5 py-3 text-xs font-semibold text-white transition-colors hover:from-emerald-600 hover:to-emerald-700 shadow-lg shadow-emerald-500/10 cursor-pointer"
                >
                  Set your monthly budget
                </motion.button>
              </Link>
            </div>
          </StaggerItem>
        )}
      </StaggerContainer>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Category Chart */}
        <div>
          <ChartCard title="Categories" subtitle="Where your money goes">
            <CategoryChart data={chartData.category} currencyCode={userCurrency} />
          </ChartCard>
        </div>

        {/* Recent Receipts */}
        <div className="card-base p-6 h-full flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Recent Receipts</h3>
            <Link
              href="/receipts"
              className="flex items-center gap-1 text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              View all
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-1 flex-1">
            {recentReceipts.length > 0 ? (
              recentReceipts.map((receipt) => (
                <ReceiptCardCompact key={receipt.id} receipt={receipt} currencyCode={userCurrency} />
              ))
            ) : (
              <p className="text-xs text-[var(--text-secondary)] py-4 text-center">No recent receipts found.</p>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
