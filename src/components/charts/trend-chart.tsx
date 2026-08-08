'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

import { getCurrencySymbol } from '@/lib/utils';

interface TrendChartProps {
  data: Array<{ day: string; amount: number }>;
  currencyCode?: string;
}

function CustomTooltip({ active, payload, label, currencyCode = 'INR' }: { active?: boolean; payload?: Array<{ value: number }>; label?: string; currencyCode?: string }) {
  if (!active || !payload) return null;
  const symbol = getCurrencySymbol(currencyCode);
  return (
    <div className="rounded-xl border border-white/[0.08] bg-[var(--bg-elevated)] px-3 py-2 shadow-xl">
      <p className="text-xs text-[var(--text-secondary)]">{label}</p>
      <p className="text-sm font-semibold text-[var(--text-primary)]">
        {symbol}{payload[0].value}
      </p>
    </div>
  );
}

export function TrendChart({ data, currencyCode = 'INR' }: TrendChartProps) {
  const symbol = getCurrencySymbol(currencyCode);
  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="trendGradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
        <XAxis
          dataKey="day"
          axisLine={false}
          tickLine={false}
          tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }}
          tickFormatter={(v: number) => `${symbol}${v}`}
        />
        <Tooltip content={<CustomTooltip currencyCode={currencyCode} />} />
        <Line
          type="monotone"
          dataKey="amount"
          stroke="url(#trendGradient)"
          strokeWidth={2.5}
          dot={{ fill: '#34d399', r: 3, strokeWidth: 0 }}
          activeDot={{ fill: '#34d399', r: 5, strokeWidth: 2, stroke: '#0a0a0f' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
