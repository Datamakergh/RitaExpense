import { useMemo, useState } from 'react';
import type { Transaction } from '../types';
import { formatCurrency, formatDate } from '../utils/format';

type TransactionsProps = {
  transactions: Transaction[];
  settings: { currency: string };
  onUpdate: (transaction: Transaction) => void;
  onDelete: (id: string) => void;
  budgets: { id: string; category: string; limit: number; spent: number; remaining: number }[];
};

const filterOptions = ['All', 'Expenses', 'Income'];

export default function Transactions({ transactions, settings, onUpdate, onDelete, budgets }: TransactionsProps) {
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedRow, setSelectedRow] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      const matchesType = selectedFilter === 'All' || (selectedFilter === 'Expenses' && tx.type === 'expense') || (selectedFilter === 'Income' && tx.type === 'income');
      const matchesSearch = tx.category.toLowerCase().includes(search.toLowerCase()) || tx.note?.toLowerCase().includes(search.toLowerCase()) || tx.account.toLowerCase().includes(search.toLowerCase());
      return matchesType && matchesSearch;
    });
  }, [transactions, selectedFilter, search]);

  const totals = useMemo(() => {
    const income = filtered.filter((tx) => tx.type === 'income').reduce((sum, tx) => sum + tx.amount, 0);
    const expenses = filtered.filter((tx) => tx.type === 'expense').reduce((sum, tx) => sum + tx.amount, 0);
    return { income, expenses, net: income - expenses };
  }, [filtered]);

  const grouped = useMemo(() => {
    return filtered.reduce<Record<string, Transaction[]>>((group, tx) => {
      const key = tx.date;
      group[key] = group[key] || [];
      group[key].push(tx);
      return group;
    }, {});
  }, [filtered]);

  return (
    <section className="rounded-3xl border border-slate-800/80 bg-slate-900/80 p-6 shadow-glass">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-slate-500">Transactions</p>
          <h2 className="mt-2 text-3xl font-semibold text-white">Your activity feed</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-[200px_auto]">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="rounded-3xl border border-slate-800 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
            placeholder="Search categories or notes"
          />
          <div className="flex flex-wrap gap-2">
            {filterOptions.map((option) => (
              <button
                key={option}
                onClick={() => setSelectedFilter(option)}
                className={`rounded-full px-4 py-2 text-sm transition ${selectedFilter === option ? 'bg-violet-500 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
          <p className="text-sm text-slate-400">Income</p>
          <p className="mt-3 text-2xl font-semibold text-emerald-300">{formatCurrency(totals.income, settings.currency)}</p>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
          <p className="text-sm text-slate-400">Expenses</p>
          <p className="mt-3 text-2xl font-semibold text-rose-300">{formatCurrency(totals.expenses, settings.currency)}</p>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
          <p className="text-sm text-slate-400">Net</p>
          <p className="mt-3 text-2xl font-semibold text-white">{formatCurrency(totals.net, settings.currency)}</p>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-950/80 p-10 text-center text-slate-400">
          <p className="text-xl font-semibold text-white">No transactions yet</p>
          <p className="mt-2 text-sm">Add an expense or income entry to start tracking.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped)
          .sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime())
          .map(([date, items]) => (
            <div key={date}>
              <p className="mb-4 text-sm uppercase tracking-[0.25em] text-slate-500">{formatDate(date)}</p>
              <div className="space-y-3">
                {items.map((tx) => (
                  <div key={tx.id} className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex flex-wrap gap-2">
                          <span className="rounded-full bg-slate-800 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-400">{tx.category}</span>
                          <span className="rounded-full bg-slate-800 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-400">{tx.account}</span>
                        </div>
                        <p className="mt-3 text-lg font-semibold text-white">{tx.note || 'No note provided'}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <p className={`text-lg font-semibold ${tx.type === 'income' ? 'text-emerald-300' : 'text-rose-300'}`}>
                          {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount, settings.currency)}
                        </p>
                        <button onClick={() => setSelectedRow(selectedRow === tx.id ? null : tx.id)} className="rounded-full border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:border-slate-500">
                          {selectedRow === tx.id ? 'Hide' : 'Details'}
                        </button>
                      </div>
                    </div>
                    {selectedRow === tx.id ? (
                      <div className="mt-4 flex flex-col gap-3 rounded-3xl border border-slate-800 bg-slate-900 p-4 text-sm text-slate-300">
                        <p>Transaction type: {tx.type}</p>
                        <p>Category: {tx.category}</p>
                        <p>Account: {tx.account}</p>
                        <p>Date: {formatDate(tx.date)}</p>
                        <p>
                          Budget progress: {budgets.find((item) => item.category === tx.category)?.spent ?? 0}/{budgets.find((item) => item.category === tx.category)?.limit ?? 0}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button onClick={() => onDelete(tx.id)} className="rounded-full bg-rose-500 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-400">
                            Delete
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
