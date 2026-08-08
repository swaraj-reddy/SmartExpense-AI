'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import type { CategorySpending } from '@/types';
import { getCurrencySymbol } from '@/lib/utils';

interface CategoryChartProps {
  data: CategorySpending[];
  currencyCode?: string;
}

function CustomTooltip({ active, payload, currencyCode = 'INR' }: { active?: boolean; payload?: Array<{ payload: CategorySpending }>; currencyCode?: string }) {
  if (!active || !payload || !payload[0]) return null;
  const d = payload[0].payload;
  const symbol = getCurrencySymbol(currencyCode);
  return (
    <div className="rounded-xl border border-white/[0.08] bg-[var(--bg-elevated)] px-3 py-2 shadow-xl">
      <p className="text-xs text-[var(--text-secondary)]">{d.category}</p>
      <p className="text-sm font-semibold text-[var(--text-primary)]">
        {symbol}{d.amount} · {d.percentage}%
      </p>
    </div>
  );
}

export function CategoryChart({ data, currencyCode = 'INR' }: CategoryChartProps) {
  const symbol = getCurrencySymbol(currencyCode);
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
      <div className="w-48 h-48 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={3}
              dataKey="amount"
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip currencyCode={currencyCode} />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex-1 grid grid-cols-2 gap-2">
        {data.map((item) => (
          <div key={item.category} className="flex items-center gap-2">
            <div
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: item.color }}
            />
            <div className="min-w-0">
              <p className="text-xs text-[var(--text-secondary)] truncate">{item.category}</p>
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                {symbol}{item.amount}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
