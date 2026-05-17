export interface Transaction {
  id: number;
  date: string;
  description: string;
  category: string;
  amount: number;
  flow_type: 'income' | 'expense';
  expense_type: 'fixed' | 'variable';
  frequency: 'one-time' | 'weekly' | 'bi-weekly' | 'monthly' | 'yearly';
  account_name: string;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  icon: string;
  bg_color: string;
}

export interface Goal {
  id: number;
  month: string;
  type: string;
  amount: number;
}

export type GoalsMap = Record<string, number>;

export interface Account {
  id: number;
  name: string;
  initial_balance: number;
  current_balance: number;
}

export const CATEGORIES = [
  'Food & Drink',
  'Transportation',
  'Groceries',
  'Entertainment',
  'Shopping',
  'Health',
  'Income',
  'Transfer'
];
