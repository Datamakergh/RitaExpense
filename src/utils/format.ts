import type { Transaction } from '../types';

export const formatCurrency = (value: number, currency: string) =>
  `${currency} ${value.toFixed(2)}`;

export const formatDate = (value: string) =>
  new Intl.DateTimeFormat('en-GB', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(value));

export const groupTransactionsByDay = (transactions: Transaction[]) => {
  return transactions.reduce<Record<string, Transaction[]>>((groups, transaction) => {
    const day = transaction.date;
    if (!groups[day]) {
      groups[day] = [];
    }
    groups[day].push(transaction);
    return groups;
  }, {});
};
