'use client';

import { motion } from 'framer-motion';
import { 
  Calendar, DollarSign, TrendingUp, Zap, AlertTriangle, 
  CheckCircle2, TrendingDown, ShoppingBag, Store, PieChart, Lightbulb,
  Settings2, X, Plus
} from 'lucide-react';
import { PageTransition, FadeIn } from '@/components/page-transition';
import { PageHeader } from '@/components/layout/page-header';
import { ChartCard } from '@/components/cards/chart-card';
import { TrendChart } from '@/components/charts/trend-chart';
import { CategoryChart } from '@/components/charts/category-chart';
import { AnimatedCounter } from '@/components/animated-counter';
import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';
import { guestStore } from '@/lib/guest-store';
import { CATEGORIES } from '@/lib/constants';
import { getCurrencySymbol } from '@/lib/utils';
import type { Receipt } from '@/types';

const ICON_MAP: Record<string, React.ElementType> = {
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  ShoppingBag,
  Store,
  PieChart
};

const DEFAULT_WIDGETS = ['monthly-spending', 'budget-progress', 'category-breakdown', 'ai-insights'];
const AVAILABLE_WIDGETS = [
  { id: 'monthly-spending', label: 'Monthly Spending' },
  { id: 'budget-progress', label: 'Budget Progress' },
  { id: 'category-breakdown', label: 'Category Breakdown' },
  { id: 'ai-insights', label: 'AI Insights' },
  { id: 'spending-trend', label: 'Spending Trend' },
  { id: 'top-merchants', label: 'Top Merchants' },
  { id: 'savings-analysis', label: 'Savings Analysis' },
];

export default function InsightsPage() {
  const [loading, setLoading] = useState(true);
  const [userCurrency, setUserCurrency] = useState('INR');
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  
  const [isEditMode, setIsEditMode] = useState(false);
  const [activeWidgets, setActiveWidgets] = useState<string[]>(DEFAULT_WIDGETS);

  const [summary, setSummary] = useState<{
    totalSpent: number;
    transactions: number;
    avgSpend: number;
    budgetRemaining: number | null;
    lastMonthSpent: number;
    budget: number | null;
  }>({
    totalSpent: 0,
    transactions: 0,
    avgSpend: 0,
    budgetRemaining: null,
    lastMonthSpent: 0,
    budget: null
  });
  
  const [chartData, setChartData] = useState<{
    monthlyTrend: Array<{ day: string; amount: number }>;
    weeklyTrend: Array<{ day: string; amount: number }>;
    category: any[];
    topCategories: any[];
    topMerchants: Array<{ name: string; count: number }>;
  }>({
    monthlyTrend: [],
    weeklyTrend: [],
    category: [],
    topCategories: [],
    topMerchants: []
  });

  const [aiInsights, setAiInsights] = useState<{
    id: string;
    title: string;
    description: string;
    icon: string;
    color: string;
  }[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('smartExpense.insights.widgets');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setActiveWidgets(parsed);
        }
      } catch(e) {}
    }
  }, []);

  const toggleWidget = (id: string) => {
    setActiveWidgets(prev => {
      const next = prev.includes(id) ? prev.filter(w => w !== id) : [...prev, id];
      localStorage.setItem('smartExpense.insights.widgets', JSON.stringify(next));
      return next;
    });
  };

  useEffect(() => {
    async function loadInsightsData() {
      let receiptsData: any[] = [];
      let profileData: any = null;
      let budget: number | null = null;

      if (guestStore.isGuestMode()) {
        profileData = guestStore.getGuestProfile();
        receiptsData = guestStore.getGuestReceipts();
        budget = profileData?.monthly_budget !== null && profileData?.monthly_budget !== undefined 
            ? Number(profileData.monthly_budget) 
            : null;
        if (profileData) {
          setUserCurrency(profileData.currency || 'INR');
        }
      } else {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const [receiptsRes, profileRes] = await Promise.all([
            supabase.from('receipts').select('*').eq('user_id', user.id).order('receipt_date', { ascending: false }),
            supabase.from('profiles').select('monthly_budget, currency').eq('id', user.id).single()
          ]);

          receiptsData = receiptsRes.data || [];
          profileData = profileRes.data;
          budget = profileData?.monthly_budget !== null && profileData?.monthly_budget !== undefined 
              ? Number(profileData.monthly_budget) 
              : null;
          
          if (profileData) {
            setUserCurrency(profileData.currency || 'INR');
          }
        } else {
          setLoading(false);
          return;
        }
      }

      const symbol = getCurrencySymbol(profileData?.currency || 'INR');

      if (receiptsData && receiptsData.length > 0) {
        const mappedReceipts = receiptsData.map((r: any) => ({
          id: r.id,
          merchant: r.merchant || 'Unknown',
          amount: Number(r.amount !== undefined ? r.amount : r.total_amount) || 0,
          date: r.date || r.receipt_date || new Date().toISOString().split('T')[0],
          category: (r.category as any) || 'other',
          paymentMethod: r.paymentMethod || r.payment_method || 'Unknown',
          status: (r.status as any) || 'processed',
          imageUrl: r.imageUrl || r.image_url || undefined,
          items: []
        }));
          
          setReceipts(mappedReceipts);

          const now = new Date();
          const currentMonth = now.getMonth();
          const currentYear = now.getFullYear();
          const currentDay = now.getDate();

          const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
          const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

          const dailyAmounts: Record<number, number> = {};
          for (let d = 1; d <= currentDay; d++) {
            dailyAmounts[d] = 0;
          }

          const weeklyAmounts = [0, 0, 0, 0, 0];

          let currentMonthSpending = 0;
          let currentMonthCount = 0;
          let lastMonthSpending = 0;
          const categoryTotals: Record<string, number> = {};
          let totalAmountAllTime = 0;
          const merchantCounts: Record<string, number> = {};

          mappedReceipts.forEach(r => {
             const rDate = new Date(r.date);
             const rMonth = rDate.getMonth();
             const rYear = rDate.getFullYear();
             
             categoryTotals[r.category] = (categoryTotals[r.category] || 0) + r.amount;
             totalAmountAllTime += r.amount;

             if (r.merchant && r.merchant !== 'Unknown') {
                 merchantCounts[r.merchant] = (merchantCounts[r.merchant] || 0) + 1;
             }

             if (rMonth === currentMonth && rYear === currentYear) {
                currentMonthSpending += r.amount;
                currentMonthCount += 1;
                
                const dayNum = rDate.getDate();
                if (dailyAmounts[dayNum] !== undefined) {
                   dailyAmounts[dayNum] += r.amount;
                }

                const weekIndex = Math.min(Math.floor((dayNum - 1) / 7), 4);
                weeklyAmounts[weekIndex] += r.amount;
             } else if (rMonth === lastMonth && rYear === lastMonthYear) {
                lastMonthSpending += r.amount;
             }
          });

          const averageSpend = currentMonthCount > 0 ? (currentMonthSpending / currentMonthCount) : 0;

          const monthlyTrendData = Object.entries(dailyAmounts).map(([day, amount]) => ({
             day: `${day}`,
             amount: Math.round(amount * 100) / 100
          }));

          const weeklyTrendData = weeklyAmounts.map((amount, index) => ({
             day: `Wk ${index + 1}`,
             amount: Math.round(amount * 100) / 100
          })).filter((v, i) => i < 4 || v.amount > 0);

          const categoryBreakdown = Object.entries(categoryTotals).map(([cat, amount]) => {
             const catDef = (CATEGORIES as any)[cat] || CATEGORIES['other'];
             return {
                category: catDef.label,
                amount: Math.round(amount * 100) / 100,
                color: catDef.color,
                percentage: totalAmountAllTime > 0 ? Math.round((amount / totalAmountAllTime) * 100) : 0
             };
          }).sort((a, b) => b.amount - a.amount);

          const topMerchantsData = Object.entries(merchantCounts)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);

          setSummary({
            totalSpent: currentMonthSpending,
            transactions: currentMonthCount,
            avgSpend: averageSpend,
            budgetRemaining: budget !== null ? budget - currentMonthSpending : null,
            lastMonthSpent: lastMonthSpending,
            budget: budget
          });

          setChartData({
            monthlyTrend: monthlyTrendData,
            weeklyTrend: weeklyTrendData,
            category: categoryBreakdown,
            topCategories: categoryBreakdown.slice(0, 5),
            topMerchants: topMerchantsData,
          });

          // Generate AI Insights
          const generatedInsights: any[] = [];
          
          if (budget !== null) {
              const percent = budget > 0 ? currentMonthSpending / budget : 0;
              if (percent > 0.9) {
                  generatedInsights.push({
                      id: 'budget-warning',
                      title: 'Budget Warning',
                      description: `You have spent ${(percent * 100).toFixed(0)}% of your monthly budget.`,
                      icon: 'AlertTriangle',
                      color: '#ef4444'
                  });
              } else if (percent > 0.75) {
                  generatedInsights.push({
                      id: 'budget-watch',
                      title: 'Approaching Budget Limit',
                      description: `You have spent ${(percent * 100).toFixed(0)}% of your monthly budget.`,
                      icon: 'AlertTriangle',
                      color: '#f59e0b'
                  });
              } else {
                  generatedInsights.push({
                      id: 'budget-good',
                      title: 'On Track',
                      description: `You have ${symbol}${(budget - currentMonthSpending).toFixed(2)} remaining for this month.`,
                      icon: 'CheckCircle2',
                      color: '#10b981'
                  });
              }
          }

          if (lastMonthSpending > 0) {
              const diff = currentMonthSpending - lastMonthSpending;
              if (diff > 0) {
                  generatedInsights.push({
                      id: 'spending-up',
                      title: 'Spending Increased',
                      description: `You spent ${symbol}${diff.toFixed(2)} more this month compared to last month.`,
                      icon: 'TrendingUp',
                      color: '#ef4444'
                  });
              } else if (diff < 0) {
                  generatedInsights.push({
                      id: 'spending-down',
                      title: 'Spending Decreased',
                      description: `Great job! You spent ${symbol}${Math.abs(diff).toFixed(2)} less this month compared to last month.`,
                      icon: 'TrendingDown',
                      color: '#10b981'
                  });
              }
          }

          const largestPurchase = mappedReceipts.reduce((max, r) => r.amount > max.amount ? r : max, { amount: 0, merchant: '' } as any);
          if (largestPurchase.amount > 0) {
              generatedInsights.push({
                  id: 'largest-purchase',
                  title: 'Largest Purchase',
                  description: `Your largest purchase was ${symbol}${largestPurchase.amount.toFixed(2)} at ${largestPurchase.merchant}.`,
                  icon: 'ShoppingBag',
                  color: '#6366f1'
              });
          }

          let topMerchant = topMerchantsData.length > 0 ? topMerchantsData[0].name : '';
          let topMerchantCount = topMerchantsData.length > 0 ? topMerchantsData[0].count : 0;

          if (topMerchantCount > 1) {
              generatedInsights.push({
                  id: 'frequent-merchant',
                  title: 'Favorite Merchant',
                  description: `You visited ${topMerchant} ${topMerchantCount} times.`,
                  icon: 'Store',
                  color: '#8b5cf6'
              });
          }

          if (categoryBreakdown.length > 0) {
              const topCat = categoryBreakdown[0];
              generatedInsights.push({
                  id: 'top-category',
                  title: 'Top Spending Category',
                  description: `You spent the most on ${topCat.category} (${symbol}${topCat.amount.toFixed(2)}).`,
                  icon: 'PieChart',
                  color: topCat.color || '#3b82f6'
              });
          }

          setAiInsights(generatedInsights.slice(0, 5));
        }
      setLoading(false);
    }
    loadInsightsData();
  }, []);

  const renderMonthlySpending = () => {
    const stats = [
      {
        label: 'Total Spent',
        value: summary.totalSpent,
        prefix: getCurrencySymbol(userCurrency),
        icon: DollarSign,
        color: '#34d399',
      },
      {
        label: 'Transactions',
        value: summary.transactions,
        prefix: '',
        icon: Calendar,
        color: '#60a5fa',
      },
      {
        label: 'Avg / Transaction',
        value: summary.avgSpend,
        prefix: getCurrencySymbol(userCurrency),
        decimals: 2,
        icon: TrendingUp,
        color: '#fbbf24',
      }
    ];

    return (
        <div className="card-base p-6 h-full relative overflow-hidden flex flex-col justify-center min-h-[280px]">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/[0.04] to-transparent pointer-events-none" />
          <div className="relative z-10">
            <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-6">
              Monthly Spending
            </h2>
            <div className="grid grid-cols-3 gap-4">
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div
                    className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${stat.color}15` }}
                  >
                    <stat.icon
                      className="h-5 w-5"
                      style={{ color: stat.color }}
                      strokeWidth={1.5}
                    />
                  </div>
                  <AnimatedCounter
                    value={stat.value}
                    prefix={stat.prefix}
                    decimals={stat.decimals || 0}
                    className="text-xl font-bold text-[var(--text-primary)] block"
                  />
                  <p className="text-xs text-[var(--text-secondary)] mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
    );
  };

  const renderBudgetProgress = () => {
    if (summary.budget === null) {
        return (
            <div className="card-base p-6 h-full flex flex-col items-center justify-center text-center min-h-[280px]">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/5 mb-3">
                  <DollarSign className="h-6 w-6 text-[var(--text-tertiary)]" />
                </div>
                <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-1">Budget Progress</h2>
                <p className="text-xs text-[var(--text-secondary)]">No budget set in Profile.</p>
            </div>
        );
    }

    const percent = Math.min(100, Math.max(0, (summary.totalSpent / summary.budget) * 100));
    const isOver = summary.totalSpent > summary.budget;

    return (
        <div className="card-base p-6 h-full flex flex-col justify-center min-h-[280px]">
            <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-6">
              Budget Progress
            </h2>
            <div className="flex justify-between text-sm mb-3">
                <span className="text-[var(--text-secondary)]">Spent: {getCurrencySymbol(userCurrency)}{summary.totalSpent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                <span className="text-[var(--text-secondary)]">Budget: {getCurrencySymbol(userCurrency)}{summary.budget.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            <div className="w-full bg-white/5 rounded-full h-3 mb-3 overflow-hidden">
                <div 
                    className={`h-full rounded-full transition-all duration-1000 ${isOver ? 'bg-red-500' : 'bg-emerald-500'}`} 
                    style={{ width: `${percent}%` }}
                />
            </div>
            <div className="text-sm font-medium text-center">
                {isOver ? (
                    <span className="text-red-400">Over budget by {getCurrencySymbol(userCurrency)}{(summary.totalSpent - summary.budget).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                ) : (
                    <span className="text-emerald-400">{getCurrencySymbol(userCurrency)}{summary.budgetRemaining?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Remaining</span>
                )}
            </div>
        </div>
    );
  };

  const renderTopMerchants = () => {
    return (
        <div className="card-base p-6 h-full flex flex-col min-h-[280px]">
          <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4">
            Top Merchants
          </h2>
          {chartData.topMerchants.length > 0 ? (
              <div className="space-y-4 flex-1 flex flex-col justify-center">
                {chartData.topMerchants.map((m, idx) => (
                  <div key={m.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-6 h-6 rounded bg-white/5 text-xs font-medium text-[var(--text-secondary)]">
                          {idx + 1}
                      </div>
                      <span className="text-sm text-[var(--text-primary)]">{m.name}</span>
                    </div>
                    <div className="text-sm font-semibold text-[var(--text-primary)]">
                      {m.count} visit{m.count !== 1 ? 's' : ''}
                    </div>
                  </div>
                ))}
              </div>
          ) : (
              <div className="flex-1 flex items-center justify-center">
                <p className="text-sm text-[var(--text-secondary)]">No merchants found.</p>
              </div>
          )}
        </div>
    );
  };

  const renderSavingsAnalysis = () => {
    const diff = summary.totalSpent - summary.lastMonthSpent;
    const isMore = diff > 0;
    const absDiff = Math.abs(diff);

    return (
        <div className="card-base p-6 h-full flex flex-col min-h-[280px]">
            <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-2">
              Savings Analysis
            </h2>
            <div className="flex-1 flex flex-col items-center justify-center mt-2">
                {summary.lastMonthSpent === 0 ? (
                    <p className="text-sm text-[var(--text-secondary)] text-center">Not enough data from last month to compare.</p>
                ) : (
                    <>
                        <div className={`flex h-14 w-14 items-center justify-center rounded-full mb-3 ${isMore ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                            {isMore ? <TrendingUp className="h-6 w-6" /> : <TrendingDown className="h-6 w-6" />}
                        </div>
                        <div className="flex items-baseline gap-1 mb-1">
                            <span className="text-2xl font-bold text-[var(--text-primary)]">
                                {getCurrencySymbol(userCurrency)}{absDiff.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                        </div>
                        <p className="text-sm text-[var(--text-secondary)]">
                            {isMore ? 'more spent than last month' : 'less spent than last month'}
                        </p>
                    </>
                )}
            </div>
        </div>
    );
  };

  const renderWidgetContent = (id: string) => {
    switch(id) {
        case 'monthly-spending': return renderMonthlySpending();
        case 'budget-progress': return renderBudgetProgress();
        case 'category-breakdown': 
            return (
                <ChartCard title="Category Breakdown" subtitle="Where your money goes">
                  <CategoryChart data={chartData.category} currencyCode={userCurrency} />
                </ChartCard>
            );
        case 'spending-trend':
            return (
                <ChartCard title="Spending Trend" subtitle="Daily patterns this month">
                  <TrendChart data={chartData.monthlyTrend} currencyCode={userCurrency} />
                </ChartCard>
            );
        case 'top-merchants': return renderTopMerchants();
        case 'savings-analysis': return renderSavingsAnalysis();
        case 'ai-insights':
            return (
              <div className="card-base p-6 h-full flex flex-col min-h-[280px]">
                <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-1">
                  AI Insights
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mb-6">Generated from your spending patterns</p>
                
                <div className="flex-1 space-y-4 flex flex-col justify-center">
                  {aiInsights.length > 0 ? aiInsights.map((insight) => {
                    const Icon = ICON_MAP[insight.icon] || Lightbulb;
                    return (
                      <div key={insight.id} className="flex gap-4 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: `${insight.color}15` }}>
                          <Icon className="h-5 w-5" style={{ color: insight.color }} />
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-[var(--text-primary)]">{insight.title}</h3>
                          <p className="text-xs text-[var(--text-secondary)] mt-0.5">{insight.description}</p>
                        </div>
                      </div>
                    );
                  }) : (
                    <div className="flex flex-col items-center justify-center h-full text-[var(--text-tertiary)] pb-4">
                       <Lightbulb className="h-8 w-8 mb-2 opacity-50" />
                       <span className="text-sm">Not enough data to generate insights yet.</span>
                    </div>
                  )}
                </div>
              </div>
            );
        default:
            return null;
    }
  };

  if (loading) {
    return (
      <PageTransition>
        <PageHeader
          title="AI Insights"
          subtitle="Personalized financial intelligence powered by AI"
        />
        <div className="flex h-[400px] items-center justify-center">
          <p className="text-sm text-[var(--text-secondary)]">Loading insights...</p>
        </div>
      </PageTransition>
    );
  }

  if (receipts.length === 0) {
    return (
      <PageTransition>
        <PageHeader
          title="AI Insights"
          subtitle="Personalized financial intelligence powered by AI"
        />
        <div className="flex flex-col h-[400px] items-center justify-center text-center p-6">
          <Zap className="h-12 w-12 text-[var(--text-tertiary)] mb-4" />
          <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-1">
            No receipt data yet.
          </h3>
          <p className="text-sm text-[var(--text-secondary)] max-w-sm">
            Scan your first receipt to generate insights.
          </p>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-2">
        <PageHeader
          title="AI Insights"
          subtitle="Personalized financial intelligence powered by AI"
        />
        <button
          onClick={() => setIsEditMode(!isEditMode)}
          className={`flex items-center gap-2 px-4 py-2 mt-2 rounded-xl text-sm font-medium transition-colors border shrink-0 ${
            isEditMode 
              ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/30' 
              : 'bg-white/5 hover:bg-white/10 text-[var(--text-primary)] border-white/10'
          }`}
        >
          {isEditMode ? <CheckCircle2 className="w-4 h-4" /> : <Settings2 className="w-4 h-4" />}
          {isEditMode ? 'Done Editing' : 'Customize Insights'}
        </button>
      </div>

      {isEditMode && (
        <FadeIn>
          <div className="card-base p-6 mb-8 border-dashed border-2 border-white/10 bg-black/20">
            <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Available Insights</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {AVAILABLE_WIDGETS.map(w => {
                const isActive = activeWidgets.includes(w.id);
                return (
                  <button
                    key={w.id}
                    onClick={() => toggleWidget(w.id)}
                    className={`flex items-center justify-between p-3 rounded-lg border text-left transition-colors ${
                      isActive 
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                        : 'bg-white/5 border-white/10 text-[var(--text-secondary)] hover:bg-white/10'
                    }`}
                  >
                    <span className="text-sm font-medium">{w.label}</span>
                    {isActive ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </button>
                );
              })}
            </div>
          </div>
        </FadeIn>
      )}

      {activeWidgets.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-white/10 rounded-2xl">
          <Settings2 className="h-10 w-10 text-[var(--text-tertiary)] mb-4 opacity-50" />
          <h3 className="text-base font-medium text-[var(--text-primary)] mb-1">No insights selected</h3>
          <p className="text-sm text-[var(--text-secondary)]">Click Customize Insights to add widgets to your dashboard.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {activeWidgets.map(id => (
            <div key={id} className="h-full">
                {renderWidgetContent(id)}
            </div>
          ))}
        </div>
      )}
    </PageTransition>
  );
}
