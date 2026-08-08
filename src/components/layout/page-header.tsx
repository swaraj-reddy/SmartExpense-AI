'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8"
    >
      <div className="min-w-0">
        <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight sm:text-3xl truncate">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0 flex items-center">{action}</div>}
    </motion.div>
  );
}
