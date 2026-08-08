'use client';

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { MonthlySpending } from '@/types';
import { getCurrencySymbol } from '@/lib/utils';

interface SpendingChartProps {
  data: MonthlySpending[];
  currencyCode?: string;
}

function CustomTooltip({ active, payload, label, currencyCode = 'INR' }: { active?: boolean; payload?: Array<{ value: number; dataKey: string }>; label?: string; currencyCode?: string }) {
  if (!active || !payload) return null;
  const symbol = getCurrencySymbol(currencyCode);
  return (
    <div className="rounded-xl border border-white/[0.08] bg-[var(--bg-elevated)] px-3 py-2 shadow-xl">
      <p className="text-xs text-[var(--text-secondary)] mb-1">{label}</p>
      {payload.map((entry) => (
        <p key={entry.dataKey} className="text-sm font-semibold text-[var(--text-primary)]">
          {entry.dataKey === 'amount' ? 'Spent' : 'Budget'}: {symbol}
          {entry.value.toLocaleString()}
        </p>
      ))}
    </div>
  );
}

export function SpendingChart({ data, currencyCode = 'INR' }: SpendingChartProps) {
  const symbol = getCurrencySymbol(currencyCode);
  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="spendingGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34d399" stopOpacity={0.2} />
            <stop offset="100%" stopColor="#34d399" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="budgetGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#60a5fa" stopOpacity={0.1} />
            <stop offset="100%" stopColor="#60a5fa" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
        <XAxis
          dataKey="month"
          axisLine={false}
          tickLine={false}
          tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }}
          tickFormatter={(v: number) => `${symbol}${v / 1000}k`}
        />
        <Tooltip content={<CustomTooltip currencyCode={currencyCode} />} />
        <Area
          type="monotone"
          dataKey="budget"
          stroke="#60a5fa"
          strokeWidth={1.5}
          strokeDasharray="6 4"
          fill="url(#budgetGradient)"
        />
        <Area
          type="monotone"
          dataKey="amount"
          stroke="#34d399"
          strokeWidth={2}
          fill="url(#spendingGradient)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
