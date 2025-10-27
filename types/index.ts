export interface User {
  id: string;
  email: string;
  password: string;
  isPremium: boolean;
  premiumExpiry?: Date;
  currency: string;
  notifications: boolean;
  darkMode: boolean;
  createdAt: Date;
}

export interface Transaction {
  id: string;
  userId: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: Date;
  receipt?: string;
  createdAt: Date;
}

export interface Budget {
  id: string;
  userId: string;
  category: string;
  limit: number;
  month: string;
  spent: number;
  createdAt: Date;
}

export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  icon: string;
  color: string;
}

export const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: 'Salary', type: 'income', icon: '💰', color: '#10b981' },
  { id: '2', name: 'Freelance', type: 'income', icon: '💼', color: '#059669' },
  { id: '3', name: 'Food', type: 'expense', icon: '🍔', color: '#ef4444' },
  { id: '4', name: 'Rent', type: 'expense', icon: '🏠', color: '#dc2626' },
  { id: '5', name: 'Entertainment', type: 'expense', icon: '🎮', color: '#f97316' },
  { id: '6', name: 'Transport', type: 'expense', icon: '🚗', color: '#f59e0b' },
  { id: '7', name: 'Shopping', type: 'expense', icon: '🛍️', color: '#ec4899' },
  { id: '8', name: 'Healthcare', type: 'expense', icon: '⚕️', color: '#8b5cf6' },
  { id: '9', name: 'Utilities', type: 'expense', icon: '💡', color: '#0ea5e9' },
  { id: '10', name: 'Other', type: 'expense', icon: '📦', color: '#6b7280' },
];
