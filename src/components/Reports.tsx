import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, CartesianGrid, XAxis, YAxis, Bar, LineChart, Line } from 'recharts';
import type { Transaction } from '../types';
import { formatCurrency } from '../utils/format';

type ReportsProps = {
  transactions: Transaction[];
  categoryData: { category: string; value: number }[];
  periodData: { date: string; total: number }[];
  currency: string;
};

const colors = ['#8b5cf6', '#f472b6', '#38bdf8', '#fb7185', '#f59e0b', '#34d399', '#60a5fa', '#94a3b8'];

export default function Reports({ categoryData, periodData, currency }: ReportsProps) {
  return (
    <section className="space-y-6">
      <div className="rounded-3xl border border-slate-800/80 bg-slate-900/80 p-6 shadow-glass">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-slate-500">Reports</p>
            <h2 className="mt-2 text-3xl font-semibold text-white">Spending intelligence</h2>
          </div>
          <p className="text-sm text-slate-400">Weekly, monthly, and category insights.</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-slate-800/80 bg-slate-900/80 p-6 shadow-glass">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-slate-500">Trend</p>
              <h3 className="text-xl font-semibold text-white">Expense timeline</h3>
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={periodData.slice(-10)}>
                <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fill: '#cbd5e1' }} />
                <YAxis tick={{ fill: '#cbd5e1' }} />
                <Tooltip formatter={(value: number) => formatCurrency(value, currency)} cursor={{ stroke: '#8b5cf6', strokeDasharray: '5 5' }} />
                <Line type="monotone" dataKey="total" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800/80 bg-slate-900/80 p-6 shadow-glass">
          <div className="mb-5">
            <p className="text-sm uppercase tracking-[0.25em] text-slate-500">Breakdown</p>
            <h3 className="text-xl font-semibold text-white">Top categories</h3>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} dataKey="value" nameKey="category" innerRadius={40} outerRadius={90} paddingAngle={3}>
                  {categoryData.map((entry, index) => (
                    <Cell key={entry.category} fill={colors[index % colors.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value, currency)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-5 space-y-3">
            {categoryData.map((item, index) => (
              <div key={item.category} className="flex items-center gap-3 rounded-3xl border border-slate-800 bg-slate-950/80 p-3">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: colors[index % colors.length] }} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-slate-300">{item.category}</p>
                </div>
                <p className="text-sm font-semibold text-white">{formatCurrency(item.value, currency)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
