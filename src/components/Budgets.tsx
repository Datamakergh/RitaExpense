import { useMemo, useState } from 'react';
import type { Budget } from '../types';
import { formatCurrency } from '../utils/format';

type BudgetsProps = {
  budgets: (Budget & { spent: number; remaining: number })[];
  currency: string;
  onSave: (budgets: Budget[]) => void;
};

export default function Budgets({ budgets, currency, onSave }: BudgetsProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftLimits, setDraftLimits] = useState<Record<string, number>>(
    budgets.reduce((acc, item) => ({ ...acc, [item.id]: item.limit }), {}),
  );

  const sorted = useMemo(() => {
    return [...budgets].sort((a, b) => (a.remaining > b.remaining ? 1 : -1));
  }, [budgets]);

  const handleSave = (id: string) => {
    if (!draftLimits[id]) return;
    onSave(budgets.map((item) => (item.id === id ? { ...item, limit: draftLimits[id] } : item)));
    setEditingId(null);
  };

  return (
    <section className="rounded-3xl border border-slate-800/80 bg-slate-900/80 p-6 shadow-glass">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-slate-500">Budgets</p>
          <h2 className="mt-2 text-3xl font-semibold text-white">Limits and progress</h2>
        </div>
        <p className="text-sm text-slate-400">Over-budget items move to the top automatically.</p>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        {sorted.map((budget) => {
          const progress = Math.min(1, budget.spent / Math.max(1, budget.limit));
          const status = progress >= 1 ? 'bg-rose-500' : progress > 0.75 ? 'bg-amber-400' : 'bg-emerald-400';
          return (
            <div key={budget.id} className="rounded-3xl border border-slate-800 bg-slate-950/80 p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.25em] text-slate-500">{budget.category}</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{formatCurrency(budget.spent, currency)} spent</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-slate-400">Limit</p>
                  {editingId === budget.id ? (
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        value={draftLimits[budget.id]}
                        onChange={(event) => setDraftLimits((current) => ({ ...current, [budget.id]: Number(event.target.value) }))}
                        className="w-24 rounded-2xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 outline-none"
                      />
                      <button onClick={() => handleSave(budget.id)} className="rounded-2xl bg-violet-500 px-3 py-2 text-sm font-semibold text-white">
                        Save
                      </button>
                    </div>
                  ) : (
                    <p className="mt-2 text-lg font-semibold text-slate-100">{formatCurrency(budget.limit, currency)}</p>
                  )}
                </div>
              </div>

              <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-800">
                <div className={`${status} h-full`} style={{ width: `${progress * 100}%` }} />
              </div>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-400">{budget.remaining < 0 ? 'Over budget' : `${formatCurrency(budget.remaining, currency)} remaining`}</p>
                <button onClick={() => setEditingId(budget.id)} className="rounded-full border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:border-slate-500">
                  Edit limit
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
