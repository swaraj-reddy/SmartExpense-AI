'use client';

import { motion } from 'framer-motion';
import { formatCurrency, formatRelativeDate } from '@/lib/utils';
import { CATEGORIES } from '@/lib/constants';
import type { Receipt } from '@/types';
import Link from 'next/link';
import {
  UtensilsCrossed, Car, ShoppingBag, Clapperboard, Apple,
  Zap, Heart, CreditCard, Plane, MoreHorizontal
} from 'lucide-react';

const iconMap: Record<string, React.ElementType> = {
  UtensilsCrossed, Car, ShoppingBag, Clapperboard, Apple,
  Zap, Heart, CreditCard, Plane, MoreHorizontal,
};

interface ReceiptCardProps {
  receipt: Receipt;
  currencyCode?: string;
}

export function ReceiptCard({ receipt, currencyCode = 'INR' }: ReceiptCardProps) {
  // Normalize category fallback
  const catKey = receipt.category && CATEGORIES[receipt.category] ? receipt.category : 'other';
  const category = CATEGORIES[catKey];
  const IconComponent = iconMap[category.icon] || MoreHorizontal;

  return (
    <Link href={`/receipts/${receipt.id}`}>
      <motion.div
        whileHover={{ y: -2, borderColor: 'rgba(255,255,255,0.1)' }}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.2 }}
        className="card-base flex items-center gap-4 p-4 cursor-pointer"
      >
        {/* Receipt Image Thumbnail or Category Icon */}
        {receipt.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={receipt.imageUrl}
            alt={receipt.merchant}
            className="h-11 w-11 shrink-0 rounded-xl object-cover bg-white/[0.04] border border-white/[0.08]"
          />
        ) : (
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
            style={{ backgroundColor: category.bgColor }}
          >
            <IconComponent className="h-5 w-5" style={{ color: category.color }} strokeWidth={1.8} />
          </div>
        )}

        {/* Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
              {receipt.merchant}
            </p>
            {receipt.status === 'pending' && (
              <span className="shrink-0 inline-flex items-center rounded-full bg-amber-500/10 px-2 py-0.5 text-[9px] font-medium text-amber-400 border border-amber-500/20">
                Pending AI Analysis
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5 truncate">
            {formatRelativeDate(receipt.date)} · {category.label}
          </p>
        </div>

        {/* Amount */}
        <div className="text-right shrink-0">
          <p className="text-sm font-bold text-[var(--text-primary)]">
            -{formatCurrency(receipt.amount, currencyCode)}
          </p>
          <p className="text-xs text-[var(--text-tertiary)] mt-0.5">{receipt.paymentMethod}</p>
        </div>
      </motion.div>
    </Link>
  );
}

export function ReceiptCardCompact({ receipt, currencyCode = 'INR' }: ReceiptCardProps) {
  const catKey = receipt.category && CATEGORIES[receipt.category] ? receipt.category : 'other';
  const category = CATEGORIES[catKey];
  const IconComponent = iconMap[category.icon] || MoreHorizontal;

  return (
    <Link href={`/receipts/${receipt.id}`}>
      <motion.div
        whileHover={{ y: -1 }}
        transition={{ duration: 0.15 }}
        className="flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-white/[0.03] cursor-pointer"
      >
        {/* Receipt Image Thumbnail or Category Icon */}
        {receipt.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={receipt.imageUrl}
            alt={receipt.merchant}
            className="h-9 w-9 shrink-0 rounded-lg object-cover bg-white/[0.04] border border-white/[0.08]"
          />
        ) : (
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
            style={{ backgroundColor: category.bgColor }}
          >
            <IconComponent className="h-4 w-4" style={{ color: category.color }} strokeWidth={1.8} />
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium text-[var(--text-primary)] truncate">
              {receipt.merchant}
            </p>
            {receipt.status === 'pending' && (
              <span className="shrink-0 inline-flex items-center rounded-full bg-amber-500/10 px-1.5 py-0.2 text-[8px] font-medium text-amber-400 border border-amber-500/20">
                Pending
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            {formatRelativeDate(receipt.date)}
          </p>
        </div>
        <p className="text-sm font-semibold text-[var(--text-primary)]">
          -{formatCurrency(receipt.amount, currencyCode)}
        </p>
      </motion.div>
    </Link>
  );
}
