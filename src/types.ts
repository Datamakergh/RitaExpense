export type TransactionType = 'expense' | 'income';

export type Category =
  | 'Food'
  | 'Transport'
  | 'Shopping'
  | 'Entertainment'
  | 'Bills'
  | 'Salary'
  | 'Savings'
  | 'Other';

export type Account = {
  id: string;
  name: string;
};

export type Transaction = {
  id: string;
  type: TransactionType;
  amount: number;
  category: Category;
  account: string;
  date: string;
  note?: string;
};

export type Budget = {
  id: string;
  category: Category;
  limit: number;
};

export type ThemeMode = 'system' | 'light' | 'dark';

export type Settings = {
  currency: string;
  theme: ThemeMode;
  defaultAccount: string;
  monthStart: number;
};

export type StoredData = {
  transactions: Transaction[];
  budgets: Budget[];
  settings: Settings;
};
