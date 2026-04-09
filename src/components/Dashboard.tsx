import type { Budget, Settings, Transaction } from '../types';
import { formatCurrency, formatDate } from '../utils/format';
import { categoryColors } from '../data';
import { BarChart, Bar, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, PieChart, Pie, Cell } from 'recharts';

type DashboardProps = {
  transactions: Transaction[];
  budgets: (Budget & { spent: number; remaining: number })[];
  settings: Settings;
  categoryBreakdown: { category: string; value: number }[];
  periodData: { date: string; total: number }[];
  onAdd: () => void;
  hasTransactions: boolean;
};

export default function Dashboard({ transactions, budgets, settings, categoryBreakdown, periodData, onAdd, hasTransactions }: DashboardProps) {
  const recent = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 4);

  return (
    <section className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="rounded-3xl border border-slate-800/80 bg-slate-900/80 p-6 shadow-glass">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-slate-500">Spending trend</p>
              <h2 className="text-xl font-semibold text-white">This month</h2>
            </div>
            <button onClick={onAdd} className="rounded-full bg-violet-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:bg-violet-400">
              Add transaction
            </button>
          </div>
          <div className="h-72">
            {hasTransactions ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={periodData.slice(-10)}>
                  <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fill: '#cbd5e1' }} />
                  <YAxis tick={{ fill: '#cbd5e1' }} />
                  <Tooltip formatter={(value: number) => formatCurrency(value, settings.currency)} cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }} />
                  <Bar dataKey="total" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full flex-col items-center justify-center rounded-3xl border border-dashed border-slate-700 bg-slate-950/60 text-slate-400">
                <p>No expense data yet.</p>
                <button onClick={onAdd} className="mt-4 rounded-full bg-violet-500 px-6 py-2 text-sm font-semibold text-white hover:bg-violet-400">
                  Start tracking
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-800/80 bg-slate-900/80 p-6 shadow-glass">
            <p className="text-sm uppercase tracking-[0.25em] text-slate-500">Category mix</p>
            <h2 className="mt-2 text-xl font-semibold text-white">Expense breakdown</h2>
            <div className="mt-6 h-64">
              {hasTransactions ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={categoryBreakdown} dataKey="value" nameKey="category" innerRadius={48} outerRadius={96} paddingAngle={3}>
                      {categoryBreakdown.map((entry) => (
                        <Cell key={entry.category} fill={['#a855f7', '#f472b6', '#38bdf8', '#fb7185', '#f59e0b', '#34d399', '#60a5fa', '#94a3b8'][Math.floor(Math.random() * 8)]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatCurrency(value, settings.currency)} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full flex-col items-center justify-center rounded-3xl border border-dashed border-slate-700 bg-slate-950/60 text-slate-400">
                  <p>No expense categories yet.</p>
                  <button onClick={onAdd} className="mt-4 rounded-full bg-violet-500 px-6 py-2 text-sm font-semibold text-white hover:bg-violet-400">
                    Add your first expense
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="rounded-3xl border border-slate-800/80 bg-slate-900/80 p-6 shadow-glass">
            <p className="text-sm uppercase tracking-[0.25em] text-slate-500">Recent activity</p>
            <div className="mt-4 space-y-4">
              {hasTransactions ? (
                recent.map((tx) => (
                  <div key={tx.id} className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-white">{tx.category}</p>
                        <p className="text-sm text-slate-400">{formatDate(tx.date)} · {tx.account}</p>
                      </div>
                      <p className={`text-sm font-semibold ${tx.type === 'income' ? 'text-emerald-300' : 'text-rose-300'}`}>
                        {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount, settings.currency)}
                      </p>
                    </div>
                    {tx.note ? <p className="mt-3 text-sm text-slate-400">{tx.note}</p> : null}
                  </div>
                ))
              ) : (
                <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-950/60 p-8 text-center text-slate-400">
                  <p>No recent transactions yet.</p>
                  <button onClick={onAdd} className="mt-4 rounded-full bg-violet-500 px-6 py-2 text-sm font-semibold text-white hover:bg-violet-400">
                    Add a transaction
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-800/80 bg-slate-900/80 p-6 shadow-glass">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-slate-500">Budgets</p>
            <h2 className="text-xl font-semibold text-white">Current month</h2>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {budgets.map((budget) => {
            const progress = Math.min(1, budget.spent / Math.max(1, budget.limit));
            const status = progress >= 1 ? 'bg-rose-500' : progress > 0.75 ? 'bg-amber-400' : 'bg-emerald-400';
            return (
              <div key={budget.id} className="rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-slate-400">{budget.category}</p>
                    <p className="mt-2 text-xl font-semibold text-white">{formatCurrency(budget.limit - budget.spent, settings.currency)} remaining</p>
                  </div>
                  <p className="rounded-full bg-slate-800 px-3 py-1 text-sm text-slate-300">{Math.round(progress * 100)}%</p>
                </div>
                <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-800">
                  <div className={`${status} h-full`} style={{ width: `${progress * 100}%` }} />
                </div>
                <p className="mt-3 text-sm text-slate-400">Spent {formatCurrency(budget.spent, settings.currency)} of {formatCurrency(budget.limit, settings.currency)}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
