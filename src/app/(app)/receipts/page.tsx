'use client';

import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Loader, Edit2, Trash2, X, AlertTriangle } from 'lucide-react';
import { PageTransition, StaggerContainer, StaggerItem } from '@/components/page-transition';
import { PageHeader } from '@/components/layout/page-header';
import { CATEGORIES } from '@/lib/constants';
import type { CategoryType, Receipt } from '@/types';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, formatRelativeDate } from '@/lib/utils';
import Link from 'next/link';
import { guestStore } from '@/lib/guest-store';

import {
  UtensilsCrossed, Car, ShoppingBag, Clapperboard, Apple,
  Zap, Heart, CreditCard, Plane, MoreHorizontal
} from 'lucide-react';

const iconMap: Record<string, React.ElementType> = {
  UtensilsCrossed, Car, ShoppingBag, Clapperboard, Apple,
  Zap, Heart, CreditCard, Plane, MoreHorizontal,
};

const timeFilters = [
  { id: 'all', label: 'All Time' },
  { id: 'current', label: 'Current Month' },
  { id: 'last', label: 'Last Month' },
];

const categoryOptions: Array<{ id: CategoryType; label: string }> = [
  { id: 'food', label: 'Food' },
  { id: 'transport', label: 'Transport' },
  { id: 'shopping', label: 'Shopping' },
  { id: 'groceries', label: 'Groceries' },
  { id: 'subscription', label: 'Subscriptions' },
  { id: 'entertainment', label: 'Entertainment' },
  { id: 'health', label: 'Health' },
  { id: 'utilities', label: 'Utilities' },
  { id: 'travel', label: 'Travel' },
  { id: 'other', label: 'Other' },
];

export default function ReceiptsPage() {
  const [search, setSearch] = useState('');
  const [activeTimeFilter, setActiveTimeFilter] = useState<'all' | 'current' | 'last'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [userCurrency, setUserCurrency] = useState('INR');
  const [dbReceipts, setDbReceipts] = useState<Receipt[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Edit State
  const [editingReceipt, setEditingReceipt] = useState<Receipt | null>(null);
  const [editMerchant, setEditMerchant] = useState('');
  const [editCategory, setEditCategory] = useState<CategoryType>('other');
  const [editPaymentMethod, setEditPaymentMethod] = useState('');
  const [editReceiptDate, setEditReceiptDate] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Delete State
  const [deletingReceipt, setDeletingReceipt] = useState<Receipt | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  async function fetchReceipts() {
    try {
      if (guestStore.isGuestMode()) {
        const profile = guestStore.getGuestProfile();
        if (profile) setUserCurrency(profile.currency || 'INR');

        const localReceipts = guestStore.getGuestReceipts();
        const mapped: Receipt[] = localReceipts.map((r: any) => ({
          id: r.id,
          merchant: r.merchant || 'Processing...',
          amount: Number(r.amount) || 0,
          date: r.date || new Date().toISOString().split('T')[0],
          category: (r.category || 'other') as CategoryType,
          paymentMethod: r.paymentMethod || 'Unknown',
          status: (r.status || 'processed') as Receipt['status'],
          imageUrl: r.imageUrl || undefined,
          items: r.items || [],
        }));
        setDbReceipts(mapped);
        return;
      }

      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        const { data: profile } = await supabase.from('profiles').select('currency').eq('id', user.id).single();
        if (profile) setUserCurrency(profile.currency || 'INR');

        const { data, error } = await supabase
          .from('receipts')
          .select('*')
          .eq('user_id', user.id)
          .order('receipt_date', { ascending: false });

        if (!error && data) {
          const mapped: Receipt[] = data.map((r: any) => ({
            id: r.id,
            merchant: r.merchant || 'Processing...',
            amount: Number(r.total_amount) || 0,
            date: r.receipt_date || new Date().toISOString().split('T')[0],
            category: (r.category || 'other') as CategoryType,
            paymentMethod: r.payment_method || 'Unknown',
            status: (r.status || 'pending') as Receipt['status'],
            imageUrl: r.image_url || undefined,
            items: [],
          }));
          setDbReceipts(mapped);
        }
      }
    } catch (err) {
      console.error('Failed to load receipts:', err);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchReceipts();
  }, []);

  const activeCategories = useMemo(() => {
    const cats = new Set<string>();
    dbReceipts.forEach((r) => {
      if (r.category) {
        cats.add(r.category);
      }
    });
    return Array.from(cats);
  }, [dbReceipts]);

  const filteredReceipts = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

    return dbReceipts.filter((r) => {
      const matchesSearch =
        r.merchant.toLowerCase().includes(search.toLowerCase()) ||
        r.category.toLowerCase().includes(search.toLowerCase());
      
      let matchesTime = true;
      const rDate = new Date(r.date);
      const rMonth = rDate.getMonth();
      const rYear = rDate.getFullYear();

      if (activeTimeFilter === 'current') {
        matchesTime = rMonth === currentMonth && rYear === currentYear;
      } else if (activeTimeFilter === 'last') {
        matchesTime = rMonth === lastMonth && rYear === lastMonthYear;
      }

      const matchesCategory = selectedCategory === 'all' || r.category === selectedCategory;

      return matchesSearch && matchesTime && matchesCategory;
    });
  }, [dbReceipts, search, activeTimeFilter, selectedCategory]);

  const handleOpenEdit = (receipt: Receipt) => {
    setEditingReceipt(receipt);
    setEditMerchant(receipt.merchant);
    setEditCategory(receipt.category);
    setEditPaymentMethod(receipt.paymentMethod);
    setEditReceiptDate(receipt.date);
  };

  const handleSaveEdit = async () => {
    if (!editingReceipt) return;
    setIsSaving(true);
    try {
      if (guestStore.isGuestMode()) {
        const localReceipts = guestStore.getGuestReceipts();
        const idx = localReceipts.findIndex((r: any) => r.id === editingReceipt.id);
        if (idx > -1) {
          localReceipts[idx] = {
            ...localReceipts[idx],
            merchant: editMerchant,
            category: editCategory,
            paymentMethod: editPaymentMethod,
            date: editReceiptDate,
          };
          localStorage.setItem('smartExpense.guest.receipts', JSON.stringify(localReceipts));
        }
        setEditingReceipt(null);
        await fetchReceipts();
        return;
      }

      const supabase = createClient();
      const { error } = await supabase
        .from('receipts')
        .update({
          merchant: editMerchant,
          category: editCategory,
          payment_method: editPaymentMethod,
          receipt_date: editReceiptDate,
        })
        .eq('id', editingReceipt.id);

      if (!error) {
        setEditingReceipt(null);
        await fetchReceipts();
      } else {
        console.error('Failed to update receipt:', error);
      }
    } catch (err) {
      console.error('Failed to update receipt:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteReceipt = async () => {
    if (!deletingReceipt) return;
    setIsDeleting(true);
    try {
      if (guestStore.isGuestMode()) {
        guestStore.deleteGuestReceipt(deletingReceipt.id);
        setDeletingReceipt(null);
        await fetchReceipts();
        return;
      }

      const supabase = createClient();
      
      // 1. Delete items first (due to foreign key constraints)
      await supabase
        .from('receipt_items')
        .delete()
        .eq('receipt_id', deletingReceipt.id);

      // 2. Delete storage image if exists
      if (deletingReceipt.imageUrl) {
        const parts = deletingReceipt.imageUrl.split('/receipts/');
        if (parts.length > 1) {
          const filePath = decodeURIComponent(parts[parts.length - 1]);
          await supabase.storage.from('receipts').remove([filePath]);
        }
      }

      // 3. Delete receipt
      const { error } = await supabase
        .from('receipts')
        .delete()
        .eq('id', deletingReceipt.id);

      if (!error) {
        setDeletingReceipt(null);
        await fetchReceipts();
      } else {
        console.error('Failed to delete receipt:', error);
      }
    } catch (err) {
      console.error('Failed to delete receipt:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <PageTransition>
      <PageHeader
        title="Receipts"
        subtitle={`${dbReceipts.length} receipts uploaded`}
      />

      {/* Search */}
      <div className="relative mb-6 flex items-center">
        <Search 
          className="absolute left-4 h-5 w-5 text-[var(--text-tertiary)] pointer-events-none z-10" 
          style={{ top: '50%', transform: 'translateY(-50%)' }}
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search receipts by merchant or category..."
          className="w-full rounded-xl border border-white/[0.06] bg-white/[0.03] py-3.5 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] transition-colors focus:border-emerald-500/50 focus:bg-white/[0.04] focus:outline-none"
          style={{ paddingLeft: '3.25rem' }}
          aria-label="Search receipts"
        />
      </div>

      {/* Category Filters */}
      {dbReceipts.length > 0 && (
        <div className="flex gap-3 overflow-x-auto no-scrollbar mb-6 pb-2">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setSelectedCategory('all')}
            className={`shrink-0 rounded-full px-5 py-2 text-xs font-semibold transition-all cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                : 'bg-white/[0.03] text-[var(--text-secondary)] border border-white/[0.06] hover:bg-white/[0.06]'
            }`}
          >
            All
          </motion.button>
          {activeCategories.map((catKey) => {
            const categoryMeta = CATEGORIES[catKey as CategoryType] || { label: catKey };
            return (
              <motion.button
                key={catKey}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedCategory(catKey)}
                className={`shrink-0 rounded-full px-5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  selectedCategory === catKey
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                    : 'bg-white/[0.03] text-[var(--text-secondary)] border border-white/[0.06] hover:bg-white/[0.06]'
                }`}
              >
                {categoryMeta.label}
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Time Filters */}
      <div className="flex gap-3 overflow-x-auto no-scrollbar mb-8 pb-2">
        {timeFilters.map((filter) => (
          <motion.button
            key={filter.id}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveTimeFilter(filter.id as any)}
            className={`shrink-0 rounded-full px-5 py-2 text-xs font-semibold transition-all cursor-pointer ${
              activeTimeFilter === filter.id
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                : 'bg-white/[0.03] text-[var(--text-secondary)] border border-white/[0.06] hover:bg-white/[0.06]'
            }`}
          >
            {filter.label}
          </motion.button>
        ))}
      </div>

      {/* Content Area */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader className="h-7 w-7 text-emerald-400 animate-spin mb-3" />
          <p className="text-xs text-[var(--text-secondary)]">Retrieving receipt records...</p>
        </div>
      ) : filteredReceipts.length > 0 ? (
        <StaggerContainer className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {filteredReceipts.map((receipt) => {
            const catKey = receipt.category && CATEGORIES[receipt.category] ? receipt.category : 'other';
            const category = CATEGORIES[catKey];
            const IconComponent = iconMap[category.icon] || MoreHorizontal;
            return (
              <StaggerItem key={receipt.id} className="relative group">
                <Link href={`/receipts/${receipt.id}`}>
                  <motion.div
                    whileHover={{ y: -2, borderColor: 'rgba(255,255,255,0.1)' }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.2 }}
                    className="card-base flex items-center gap-4 p-4 pr-24 cursor-pointer relative"
                  >
                    {/* Thumbnail */}
                    {receipt.imageUrl ? (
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
                            Pending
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
                        -{formatCurrency(receipt.amount, userCurrency)}
                      </p>
                      <p className="text-xs text-[var(--text-tertiary)] mt-0.5">{receipt.paymentMethod}</p>
                    </div>
                  </motion.div>
                </Link>

                {/* Edit & Delete Action Buttons overlay */}
                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleOpenEdit(receipt);
                    }}
                    className="p-2 rounded-lg bg-[#18181b] border border-white/10 text-[var(--text-secondary)] hover:text-emerald-400 hover:bg-white/[0.04] transition-all cursor-pointer shadow-lg"
                    title="Edit Receipt"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setDeletingReceipt(receipt);
                    }}
                    className="p-2 rounded-lg bg-[#18181b] border border-white/10 text-[var(--text-secondary)] hover:text-red-400 hover:bg-white/[0.04] transition-all cursor-pointer shadow-lg"
                    title="Delete Receipt"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.04]">
            <Search className="h-7 w-7 text-[var(--text-tertiary)]" />
          </div>
          <p className="text-sm font-medium text-[var(--text-primary)]">No receipts found</p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Try scanning or uploading a receipt image
          </p>
        </div>
      )}

      {/* Edit Modal */}
      <AnimatePresence>
        {editingReceipt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setEditingReceipt(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="card-base w-full max-w-md p-6 bg-[#09090b] border border-white/10 shadow-2xl rounded-2xl relative"
            >
              <button
                onClick={() => setEditingReceipt(null)}
                className="absolute top-4 right-4 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-5 w-5" />
              </button>

              <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">Edit Receipt</h3>
              <p className="text-sm text-[var(--text-secondary)] mb-6">
                Modify transaction details below.
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Merchant</label>
                  <input
                    type="text"
                    value={editMerchant}
                    onChange={(e) => setEditMerchant(e.target.value)}
                    placeholder="Merchant Name"
                    className="w-full rounded-xl border border-white/[0.06] bg-white/[0.03] p-3 text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-emerald-500/50 focus:bg-white/[0.04] focus:outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Category</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as CategoryType)}
                    className="w-full rounded-xl border border-white/[0.06] bg-[#09090b] p-3 text-[var(--text-primary)] focus:border-emerald-500/50 focus:outline-none text-sm"
                  >
                    {categoryOptions.map((opt) => (
                      <option key={opt.id} value={opt.id} className="bg-[#09090b] text-[var(--text-primary)]">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Payment Method</label>
                  <input
                    type="text"
                    value={editPaymentMethod}
                    onChange={(e) => setEditPaymentMethod(e.target.value)}
                    placeholder="e.g. Credit Card"
                    className="w-full rounded-xl border border-white/[0.06] bg-white/[0.03] p-3 text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-emerald-500/50 focus:bg-white/[0.04] focus:outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Receipt Date</label>
                  <input
                    type="date"
                    value={editReceiptDate}
                    onChange={(e) => setEditReceiptDate(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.06] bg-[#09090b] p-3 text-[var(--text-primary)] focus:border-emerald-500/50 focus:outline-none text-sm"
                  />
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={() => setEditingReceipt(null)}
                    className="flex-1 rounded-xl border border-white/[0.06] bg-transparent py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-white/[0.03]"
                    disabled={isSaving}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    className="flex-1 rounded-xl bg-emerald-500 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-600 disabled:opacity-50"
                    disabled={isSaving || !editMerchant}
                  >
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Dialog */}
      <AnimatePresence>
        {deletingReceipt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-6"
            onClick={() => setDeletingReceipt(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl border border-white/[0.06] bg-[var(--bg-surface)] p-6 shadow-2xl"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10">
                <AlertTriangle className="h-6 w-6 text-red-400" />
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-1">Delete Receipt?</h3>
              <p className="text-sm text-[var(--text-secondary)] mb-6">
                Are you sure you want to permanently delete this receipt and all its associated items? This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeletingReceipt(null)}
                  className="flex-1 rounded-xl border border-white/[0.06] bg-white/[0.03] py-2.5 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-white/[0.06]"
                  disabled={isDeleting}
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteReceipt}
                  className="flex-1 rounded-xl bg-red-500 py-2.5 text-center text-sm font-medium text-white transition-colors hover:bg-red-600 cursor-pointer disabled:opacity-50"
                  disabled={isDeleting}
                >
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
