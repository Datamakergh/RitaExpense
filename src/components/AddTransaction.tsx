import { useMemo, useState } from 'react';
import type { Account, Category, Transaction, TransactionType } from '../types';
import { categoryColors, defaultBudgets } from '../data';
import { formatCurrency } from '../utils/format';

type AddTransactionProps = {
  accounts: Account[];
  defaultAccount: string;
  onSave: (transaction: Transaction) => void;
  onCancel: () => void;
};

const categories: Category[] = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Bills', 'Salary', 'Savings', 'Other'];

export default function AddTransaction({ accounts, defaultAccount, onSave, onCancel }: AddTransactionProps) {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('Food');
  const [account, setAccount] = useState(defaultAccount);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');

  const budgetHint = useMemo(() => {
    const budget = defaultBudgets.find((item) => item.category === category);
    if (!budget) return null;
    const budgetRemaining = budget.limit;
    return `Budget cap for ${category}: ${formatCurrency(budgetRemaining, 'GH₵')}`;
  }, [category]);

  const isValid = Number(amount) > 0 && category.length > 0;

  const handleSave = () => {
    if (!isValid) return;
    const transaction: Transaction = {
      id: crypto.randomUUID(),
      type,
      amount: Number(amount),
      category,
      account,
      date,
      note: note.trim() || undefined,
    };
    onSave(transaction);
  };

  return (
    <section className="rounded-3xl border border-slate-800/80 bg-slate-900/80 p-6 shadow-glass">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-slate-500">Add transaction</p>
          <h2 className="mt-2 text-3xl font-semibold text-white">Fast entry</h2>
        </div>
        <div className="flex items-center gap-2">
          <button className="rounded-full border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-slate-500" onClick={onCancel}>
            Cancel
          </button>
          <button className="rounded-full bg-violet-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-400" onClick={handleSave} disabled={!isValid}>
            Save
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-6">
          <div className="flex items-center gap-2 rounded-3xl border border-slate-800 bg-slate-900 p-3">
            <button className={`flex-1 rounded-2xl py-3 text-sm font-semibold transition ${type === 'expense' ? 'bg-rose-500 text-white' : 'text-slate-300 hover:bg-slate-800'}`} onClick={() => setType('expense')}>
              Expense
            </button>
            <button className={`flex-1 rounded-2xl py-3 text-sm font-semibold transition ${type === 'income' ? 'bg-emerald-500 text-white' : 'text-slate-300 hover:bg-slate-800'}`} onClick={() => setType('income')}>
              Income
            </button>
          </div>
          <div className="mt-6">
            <label className="text-sm font-medium text-slate-300">Amount</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="mt-3 w-full rounded-3xl border border-slate-800 bg-slate-950 px-4 py-4 text-4xl font-semibold text-white outline-none ring-2 ring-transparent transition focus:border-violet-500 focus:ring-violet-500/30"
              placeholder="0.00"
            />
            <p className="mt-3 text-sm text-slate-500">{budgetHint}</p>
          </div>

          <div className="mt-8">
            <p className="text-sm font-medium text-slate-300">Category</p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {categories
                .filter((item) => (type === 'expense' ? item !== 'Salary' : item !== 'Shopping'))
                .map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    className={`rounded-3xl border px-4 py-3 text-left transition ${category === item ? 'border-violet-500 bg-violet-500/10 text-white' : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-600 hover:bg-slate-900'}`}
                  >
                    <span className={`${categoryColors[item] || 'bg-slate-700 text-slate-200'} inline-flex rounded-2xl px-2 py-1 text-xs font-semibold`}>
                      {item}
                    </span>
                  </button>
                ))}
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-6">
          <div className="space-y-5">
            <div>
              <label className="text-sm font-medium text-slate-300">Account</label>
              <select value={account} onChange={(event) => setAccount(event.target.value)} className="mt-3 w-full rounded-3xl border border-slate-800 bg-slate-900 px-4 py-3 text-slate-100 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20">
                {accounts.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-300">Date</label>
              <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="mt-3 w-full rounded-3xl border border-slate-800 bg-slate-900 px-4 py-3 text-slate-100 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-300">Note (optional)</label>
              <textarea value={note} onChange={(event) => setNote(event.target.value)} rows={4} className="mt-3 w-full rounded-3xl border border-slate-800 bg-slate-900 px-4 py-3 text-slate-100 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20" placeholder="Add a quick description..." />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
