import { useEffect, useMemo, useState } from 'react';
import type { Budget, Category, Settings, Transaction } from './types';
import { defaultAccounts, defaultBudgets, defaultSettings, sampleTransactions } from './data';
import { clearStoredData, loadStoredData, saveStoredData } from './utils/storage';
import { formatCurrency, formatDate } from './utils/format';
import { createTransactionCsv, downloadTextFile } from './utils/csv';
import Dashboard from './components/Dashboard';
import AddTransaction from './components/AddTransaction';
import Transactions from './components/Transactions';
import Budgets from './components/Budgets';
import Reports from './components/Reports';
import SettingsPanel from './components/Settings';

const screens = ['Dashboard', 'Add', 'Transactions', 'Budgets', 'Reports', 'Settings'] as const;
const validCategories = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Bills', 'Salary', 'Savings', 'Other'] as const;

type Screen = (typeof screens)[number];
type CategoryType = (typeof validCategories)[number];

function App() {
  const stored = loadStoredData();
  const [screen, setScreen] = useState<Screen>('Dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>(stored?.transactions ?? []);
  const [budgets, setBudgets] = useState<Budget[]>(stored?.budgets ?? defaultBudgets);
  const [settings, setSettings] = useState<Settings>(stored?.settings ?? defaultSettings);

  useEffect(() => {
    saveStoredData({ transactions, budgets, settings });
  }, [transactions, budgets, settings]);

  const balances = useMemo(() => {
    const income = transactions.filter((tx) => tx.type === 'income').reduce((sum, tx) => sum + tx.amount, 0);
    const expenses = transactions.filter((tx) => tx.type === 'expense').reduce((sum, tx) => sum + tx.amount, 0);
    const savings = Math.max(0, income - expenses);
    return { income, expenses, savings, net: income - expenses };
  }, [transactions]);

  const currentMonth = useMemo(() => {
    const month = new Date().getMonth();
    const year = new Date().getFullYear();
    return transactions.filter((tx) => {
      const date = new Date(tx.date);
      return date.getMonth() === month && date.getFullYear() === year;
    });
  }, [transactions]);

  const budgetProgress = useMemo(() => {
    return budgets.map((budget) => {
      const spent = currentMonth
        .filter((tx) => tx.type === 'expense' && tx.category === budget.category)
        .reduce((sum, tx) => sum + tx.amount, 0);
      return { ...budget, spent, remaining: Math.max(0, budget.limit - spent) };
    });
  }, [budgets, currentMonth]);

  const hasTransactions = transactions.length > 0;
  const displayCurrency = (amount: number) => (hasTransactions ? formatCurrency(amount, settings.currency) : '--');
  const budgetHealthText = hasTransactions ? `${budgetProgress.filter((item) => item.spent >= item.limit).length} over budget` : 'No expense data';

  const categoryBreakdown = useMemo(() => {
    const totals = transactions.reduce<Record<string, number>>((acc, tx) => {
      if (tx.type === 'expense') {
        acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
      }
      return acc;
    }, {});
    return Object.entries(totals).map(([category, value]) => ({ category, value }));
  }, [transactions]);

  const periodData = useMemo(() => {
    const groups: Record<string, number> = {};
    const recent = [...transactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    recent.forEach((tx) => {
      if (tx.type === 'expense') {
        groups[tx.date] = (groups[tx.date] || 0) + tx.amount;
      }
    });
    return Object.entries(groups).map(([date, total]) => ({ date, total }));
  }, [transactions]);

  const handleAddTransaction = (transaction: Transaction) => {
    setTransactions((current) => [transaction, ...current]);
    setScreen('Dashboard');
  };

  const handleUpdateTransaction = (updated: Transaction) => {
    setTransactions((current) => current.map((tx) => (tx.id === updated.id ? updated : tx)));
  };

  const handleRemoveTransaction = (id: string) => {
    setTransactions((current) => current.filter((tx) => tx.id !== id));
  };

  const handleExportTransactions = () => {
    const csv = createTransactionCsv(transactions);
    downloadTextFile(csv, `rita-transactions-${new Date().toISOString().slice(0, 10)}.csv`);
  };

  const handleImportTransactions = (imported: Transaction[]) => {
    if (imported.length === 0) {
      return;
    }
    setTransactions((current) => [...imported, ...current]);
    setScreen('Transactions');
  };

  const handleExportBackup = () => {
    const backupText = JSON.stringify({ transactions, budgets, settings }, null, 2);
    downloadTextFile(backupText, `rita-backup-${new Date().toISOString().slice(0, 10)}.json`);
  };

  const handleImportBackup = (backupText: string) => {
    try {
      const parsed = JSON.parse(backupText);
      if (
        !parsed ||
        !Array.isArray(parsed.transactions) ||
        !Array.isArray(parsed.budgets) ||
        typeof parsed.settings !== 'object' ||
        parsed.settings === null
      ) {
        return;
      }

      const importedTransactions = parsed.transactions
        .filter((item: any) => item && typeof item === 'object')
        .map((item: any) => {
          const categoryValue = typeof item.category === 'string' ? item.category : 'Other';
          const category = (validCategories.includes(categoryValue as CategoryType) ? categoryValue : 'Other') as Category;
          return {
            id: typeof item.id === 'string' ? item.id : crypto.randomUUID(),
            type: item.type === 'income' ? 'income' : 'expense',
            amount: typeof item.amount === 'number' ? item.amount : Number(item.amount) || 0,
            category,
            account: typeof item.account === 'string' ? item.account : defaultSettings.defaultAccount,
            date: typeof item.date === 'string' ? item.date : new Date().toISOString().slice(0, 10),
            note: typeof item.note === 'string' ? item.note : undefined,
          };
        })
        .filter((item: Transaction) => item.amount > 0);

      const importedBudgets = parsed.budgets
        .filter((item: any) => item && typeof item === 'object')
        .map((item: any) => ({
          id: typeof item.id === 'string' ? item.id : crypto.randomUUID(),
          category: typeof item.category === 'string' ? item.category : 'Other',
          limit: typeof item.limit === 'number' ? item.limit : Number(item.limit) || 0,
        }));

      const importedSettings = {
        currency: typeof parsed.settings.currency === 'string' ? parsed.settings.currency : defaultSettings.currency,
        theme: ['system', 'light', 'dark'].includes(parsed.settings.theme) ? parsed.settings.theme : defaultSettings.theme,
        defaultAccount: typeof parsed.settings.defaultAccount === 'string' ? parsed.settings.defaultAccount : defaultSettings.defaultAccount,
        monthStart: typeof parsed.settings.monthStart === 'number' ? parsed.settings.monthStart : Number(parsed.settings.monthStart) || defaultSettings.monthStart,
      };

      if (importedTransactions.length > 0) {
        setTransactions(importedTransactions);
      }
      if (importedBudgets.length > 0) {
        setBudgets(importedBudgets);
      }
      setSettings(importedSettings);
      setScreen('Dashboard');
    } catch (error) {
      console.warn('Invalid backup JSON imported', error);
    }
  };

  const handleResetData = () => {
    clearStoredData();
    setTransactions(sampleTransactions);
    setBudgets(defaultBudgets);
    setSettings(defaultSettings);
    setScreen('Dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-6 flex flex-col gap-4 rounded-3xl border border-slate-800/80 bg-slate-900/70 p-6 shadow-glass backdrop-blur">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Rita Expense Tracker</p>
              <h1 className="text-3xl font-semibold text-white">Financial dashboard and money control</h1>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-3 rounded-full border border-slate-800 bg-slate-950/80 px-3 py-2">
                <img src="/profile.svg" alt="Profile" className="h-11 w-11 rounded-full border border-slate-700 bg-slate-800 object-cover" />
                <div className="text-left">
                  <p className="text-sm text-slate-400">Welcome back,</p>
                  <p className="text-base font-semibold text-white">Rita</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {screens.map((item) => (
                  <button
                    key={item}
                    onClick={() => setScreen(item)}
                    className={`rounded-full px-4 py-2 text-sm transition ${screen === item ? 'bg-violet-500 text-white shadow-lg shadow-violet-500/20' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl border border-slate-800/80 bg-slate-900/80 p-5">
              <p className="text-sm text-slate-400">Current balance</p>
              <p className="mt-3 text-3xl font-semibold text-white">{displayCurrency(balances.net)}</p>
              <p className="mt-2 text-sm text-slate-400">{hasTransactions ? `Income: ${formatCurrency(balances.income, settings.currency)} · Expenses: ${formatCurrency(balances.expenses, settings.currency)}` : 'Add a transaction to see your balance.'}</p>
            </div>
            <div className="rounded-3xl border border-slate-800/80 bg-slate-900/80 p-5">
              <p className="text-sm text-slate-400">Monthly spending</p>
              <p className="mt-3 text-3xl font-semibold text-white">{displayCurrency(currentMonth.filter((tx) => tx.type === 'expense').reduce((sum, tx) => sum + tx.amount, 0))}</p>
              <p className="mt-2 text-sm text-slate-400">{hasTransactions ? `${currentMonth.length} transactions this month` : 'No spending yet'}</p>
            </div>
            <div className="rounded-3xl border border-slate-800/80 bg-slate-900/80 p-5">
              <p className="text-sm text-slate-400">Budget health</p>
              <p className="mt-3 text-3xl font-semibold text-white">{budgetHealthText}</p>
              <p className="mt-2 text-sm text-slate-400">{hasTransactions ? 'Sorted by urgency from top to bottom in Budgets' : 'Budgets are ready once you add expenses.'}</p>
            </div>
          </div>
        </header>

        <main className="space-y-6">
          {screen === 'Dashboard' && (
            <Dashboard
              transactions={transactions}
              budgets={budgetProgress}
              settings={settings}
              categoryBreakdown={categoryBreakdown}
              periodData={periodData}
              onAdd={() => setScreen('Add')}
              hasTransactions={hasTransactions}
            />
          )}
          {screen === 'Add' && (
            <AddTransaction
              accounts={defaultAccounts}
              defaultAccount={settings.defaultAccount}
              onSave={handleAddTransaction}
              onCancel={() => setScreen('Dashboard')}
            />
          )}
          {screen === 'Transactions' && (
            <Transactions
              transactions={transactions}
              budgets={budgetProgress}
              settings={settings}
              onUpdate={handleUpdateTransaction}
              onDelete={handleRemoveTransaction}
            />
          )}
          {screen === 'Budgets' && (
            <Budgets budgets={budgetProgress} currency={settings.currency} onSave={setBudgets} />
          )}
          {screen === 'Reports' && (
            <Reports
              transactions={transactions}
              categoryData={categoryBreakdown}
              periodData={periodData}
              currency={settings.currency}
            />
          )}
          {screen === 'Settings' && (
            <SettingsPanel
              settings={settings}
              accounts={defaultAccounts}
              onUpdate={setSettings}
              onReset={handleResetData}
              onExportCsv={handleExportTransactions}
              onImportCsv={handleImportTransactions}
              onExportJson={handleExportBackup}
              onImportJson={handleImportBackup}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
