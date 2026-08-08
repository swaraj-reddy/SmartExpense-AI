import type { Category, CategoryType } from '@/types';

export const APP_NAME = 'SmartExpense AI';
export const APP_TAGLINE = 'Your AI Financial Copilot';

export const NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard', icon: 'LayoutDashboard' },
  { label: 'Scan', href: '/scan', icon: 'ScanLine' },
  { label: 'Receipts', href: '/receipts', icon: 'Receipt' },
  { label: 'Insights', href: '/insights', icon: 'TrendingUp' },
  { label: 'Chat', href: '/chat', icon: 'MessageSquare' },
  { label: 'Profile', href: '/profile', icon: 'User' },
] as const;

export const BOTTOM_NAV_ITEMS = [
  { label: 'Home', href: '/dashboard', icon: 'LayoutDashboard' },
  { label: 'Receipts', href: '/receipts', icon: 'Receipt' },
  { label: 'Scan', href: '/scan', icon: 'ScanLine' },
  { label: 'Insights', href: '/insights', icon: 'TrendingUp' },
  { label: 'Profile', href: '/profile', icon: 'User' },
] as const;

export const CATEGORIES: Record<CategoryType, Category> = {
  food: {
    id: 'food',
    label: 'Food & Dining',
    icon: 'UtensilsCrossed',
    color: '#f97316',
    bgColor: 'rgba(249, 115, 22, 0.12)',
  },
  transport: {
    id: 'transport',
    label: 'Transport',
    icon: 'Car',
    color: '#3b82f6',
    bgColor: 'rgba(59, 130, 246, 0.12)',
  },
  shopping: {
    id: 'shopping',
    label: 'Shopping',
    icon: 'ShoppingBag',
    color: '#a855f7',
    bgColor: 'rgba(168, 85, 247, 0.12)',
  },
  entertainment: {
    id: 'entertainment',
    label: 'Entertainment',
    icon: 'Clapperboard',
    color: '#ec4899',
    bgColor: 'rgba(236, 72, 153, 0.12)',
  },
  groceries: {
    id: 'groceries',
    label: 'Groceries',
    icon: 'Apple',
    color: '#22c55e',
    bgColor: 'rgba(34, 197, 94, 0.12)',
  },
  utilities: {
    id: 'utilities',
    label: 'Utilities',
    icon: 'Zap',
    color: '#eab308',
    bgColor: 'rgba(234, 179, 8, 0.12)',
  },
  health: {
    id: 'health',
    label: 'Health',
    icon: 'Heart',
    color: '#ef4444',
    bgColor: 'rgba(239, 68, 68, 0.12)',
  },
  subscription: {
    id: 'subscription',
    label: 'Subscriptions',
    icon: 'CreditCard',
    color: '#06b6d4',
    bgColor: 'rgba(6, 182, 212, 0.12)',
  },
  travel: {
    id: 'travel',
    label: 'Travel',
    icon: 'Plane',
    color: '#8b5cf6',
    bgColor: 'rgba(139, 92, 246, 0.12)',
  },
  other: {
    id: 'other',
    label: 'Other',
    icon: 'MoreHorizontal',
    color: '#6b7280',
    bgColor: 'rgba(107, 114, 128, 0.12)',
  },
};

export const QUICK_ACTIONS = [
  { label: 'Scan Receipt', href: '/scan', icon: 'ScanLine', color: '#34d399' },
  { label: 'View Insights', href: '/insights', icon: 'TrendingUp', color: '#60a5fa' },
  { label: 'Chat with AI', href: '/chat', icon: 'MessageSquare', color: '#a78bfa' },
  { label: 'All Receipts', href: '/receipts', icon: 'Receipt', color: '#f97316' },
] as const;

export const SUGGESTED_QUESTIONS = [
  'How much did I spend this month?',
  'What are my top spending categories?',
  'How can I save more money?',
  'Am I staying within my budget?',
  'Show me my spending trends',
  'Any unusual transactions this week?',
] as const;
