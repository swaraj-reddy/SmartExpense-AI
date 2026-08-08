export interface Receipt {
  id: string;
  merchant: string;
  amount: number;
  date: string;
  category: CategoryType;
  paymentMethod: string;
  items: ReceiptItem[];
  status: 'processed' | 'pending' | 'failed';
  imageUrl?: string;
}

export interface ReceiptItem {
  name: string;
  quantity: number;
  price: number;
}

export type CategoryType =
  | 'food'
  | 'transport'
  | 'shopping'
  | 'entertainment'
  | 'groceries'
  | 'utilities'
  | 'health'
  | 'subscription'
  | 'travel'
  | 'other';

export interface Category {
  id: CategoryType;
  label: string;
  icon: string;
  color: string;
  bgColor: string;
}

export interface MonthlySpending {
  month: string;
  amount: number;
  budget: number;
}

export interface CategorySpending {
  category: string;
  amount: number;
  color: string;
  percentage: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface InsightCard {
  id: string;
  type: 'saving' | 'warning' | 'trend' | 'tip';
  title: string;
  description: string;
  metric?: string;
  metricLabel?: string;
  icon: string;
}

export interface UserProfile {
  name: string;
  email: string;
  avatar?: string;
  memberSince: string;
  plan: 'free' | 'pro' | 'premium';
}

export interface NavItem {
  label: string;
  href: string;
  icon: string;
}
