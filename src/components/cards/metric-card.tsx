'use client';

import { motion } from 'framer-motion';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { AnimatedCounter } from '@/components/animated-counter';

interface MetricCardProps {
  label: string;
  value: number | string | null;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  trend?: { value: number; isPositive: boolean } | null;
  icon: LucideIcon;
  iconColor?: string;
  iconBgColor?: string;
}

export function MetricCard({
  label,
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  trend,
  icon: Icon,
  iconColor = 'var(--emerald-400)',
  iconBgColor = 'var(--emerald-glow)',
}: MetricCardProps) {
  return (
    <motion.div
      whileHover={{ y: -4, borderColor: 'rgba(255,255,255,0.12)', boxShadow: '0 12px 30px -10px rgba(0,0,0,0.5)' }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="card-base flex flex-col gap-6 p-6"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold tracking-wider uppercase text-[var(--text-secondary)]">{label}</span>
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
          style={{ backgroundColor: iconBgColor }}
        >
          <Icon className="h-5 w-5" style={{ color: iconColor }} strokeWidth={1.8} />
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-2 mt-1">
        {typeof value === 'number' ? (
          <AnimatedCounter
            value={value}
            prefix={prefix}
            suffix={suffix}
            decimals={decimals}
            className="text-3xl font-bold tracking-tight text-[var(--text-primary)]"
          />
        ) : (
          <span className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            {value === null ? '--' : value}
          </span>
        )}
        {trend && (
          <div
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold shrink-0 ${
              trend.isPositive
                ? 'bg-emerald-500/10 text-emerald-400'
                : 'bg-red-500/10 text-red-400'
            }`}
          >
            {trend.isPositive ? (
              <TrendingUp className="h-3.5 w-3.5" />
            ) : (
              <TrendingDown className="h-3.5 w-3.5" />
            )}
            {trend.value}%
          </div>
        )}
      </div>
    </motion.div>
  );
}
