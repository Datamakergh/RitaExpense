import type { Account, Budget, Settings, Transaction } from './types';

export const defaultAccounts: Account[] = [
  { id: 'cash', name: 'Cash' },
  { id: 'bank', name: 'Bank' },
  { id: 'mobile', name: 'Mobile Money' },
];

export const defaultBudgets: Budget[] = [
  { id: 'food', category: 'Food', limit: 450 },
  { id: 'transport', category: 'Transport', limit: 180 },
  { id: 'shopping', category: 'Shopping', limit: 250 },
  { id: 'entertainment', category: 'Entertainment', limit: 120 },
  { id: 'bills', category: 'Bills', limit: 300 },
];

export const defaultSettings: Settings = {
  currency: 'GH₵',
  theme: 'system',
  defaultAccount: 'cash',
  monthStart: 1,
};

export const sampleTransactions: Transaction[] = [];

export const categoryColors: Record<string, string> = {
  Food: 'bg-rose-500/10 text-rose-200',
  Transport: 'bg-cyan-500/10 text-cyan-200',
  Shopping: 'bg-fuchsia-500/10 text-fuchsia-200',
  Entertainment: 'bg-violet-500/10 text-violet-200',
  Bills: 'bg-orange-500/10 text-orange-200',
  Salary: 'bg-emerald-500/10 text-emerald-200',
  Savings: 'bg-sky-500/10 text-sky-200',
  Other: 'bg-slate-500/10 text-slate-200',
};
