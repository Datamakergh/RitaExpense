import { useRef, useState, type ChangeEvent } from 'react';
import type { Account, Settings, ThemeMode, Transaction } from '../types';
import { parseTransactionsCsv } from '../utils/csv';

type SettingsProps = {
  settings: Settings;
  accounts: Account[];
  onUpdate: (settings: Settings) => void;
  onReset: () => void;
  onExportCsv: () => void;
  onImportCsv: (transactions: Transaction[]) => void;
  onExportJson: () => void;
  onImportJson: (backupText: string) => void;
};

const currencies = ['GH₵', 'USD', 'EUR', 'GBP'];
const themes: ThemeMode[] = ['system', 'light', 'dark'];

export default function Settings({ settings, accounts, onUpdate, onReset, onExportCsv, onImportCsv, onExportJson, onImportJson }: SettingsProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputJsonRef = useRef<HTMLInputElement | null>(null);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const handleChooseFile = () => {
    fileInputRef.current?.click();
  };

  const handleChooseJsonFile = () => {
    fileInputJsonRef.current?.click();
  };

  const handleImportChange = async (event: ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    setImportMessage(null);
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const text = await file.text();
      const importedTransactions = parseTransactionsCsv(text);
      if (importedTransactions.length === 0) {
        setImportError('No valid transaction rows were found in the CSV file.');
        return;
      }
      onImportCsv(importedTransactions);
      setImportMessage(`${importedTransactions.length} transactions imported successfully.`);
    } catch (error) {
      setImportError('Unable to parse CSV file. Please use the exported format.');
      console.error(error);
    } finally {
      event.target.value = '';
    }
  };

  const handleImportJsonChange = async (event: ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    setImportMessage(null);
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const text = await file.text();
      onImportJson(text);
      setImportMessage('Backup restored successfully.');
    } catch (error) {
      setImportError('Unable to parse backup JSON file.');
      console.error(error);
    } finally {
      event.target.value = '';
    }
  };

  return (
    <section className="rounded-3xl border border-slate-800/80 bg-slate-900/80 p-6 shadow-glass">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-slate-500">Settings</p>
          <h2 className="mt-2 text-3xl font-semibold text-white">Preferences and backups</h2>
        </div>
        <button onClick={onReset} className="rounded-full bg-rose-500 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-400">
          Reset data
        </button>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
          <p className="text-sm font-semibold text-slate-300">Currency</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {currencies.map((currency) => (
              <button key={currency} onClick={() => onUpdate({ ...settings, currency })} className={`rounded-full px-4 py-2 text-sm transition ${settings.currency === currency ? 'bg-violet-500 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>
                {currency}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
          <p className="text-sm font-semibold text-slate-300">Theme</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {themes.map((theme) => (
              <button key={theme} onClick={() => onUpdate({ ...settings, theme })} className={`rounded-full px-4 py-2 text-sm transition ${settings.theme === theme ? 'bg-violet-500 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>
                {theme}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
          <p className="text-sm font-semibold text-slate-300">Default account</p>
          <select value={settings.defaultAccount} onChange={(event) => onUpdate({ ...settings, defaultAccount: event.target.value })} className="mt-4 w-full rounded-3xl border border-slate-800 bg-slate-900 px-4 py-3 text-slate-100 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20">
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>{account.name}</option>
            ))}
          </select>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
          <p className="text-sm font-semibold text-slate-300">Month starts on</p>
          <input type="number" min={1} max={28} value={settings.monthStart} onChange={(event) => onUpdate({ ...settings, monthStart: Number(event.target.value) })} className="mt-4 w-full rounded-3xl border border-slate-800 bg-slate-900 px-4 py-3 text-slate-100 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20" />
          <p className="mt-3 text-sm text-slate-400">Use this for budget cycles and monthly reports.</p>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
          <p className="text-sm font-semibold text-slate-300">Import / export</p>
          <div className="mt-4 flex flex-col gap-3">
            <button onClick={onExportCsv} className="rounded-full bg-violet-500 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-400">
              Export transactions CSV
            </button>
            <button onClick={handleChooseFile} className="rounded-full border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-100 hover:border-slate-500">
              Import transactions CSV
            </button>
            <input ref={fileInputRef} type="file" accept="text/csv" onChange={handleImportChange} className="hidden" />
            {importMessage ? <p className="text-sm text-emerald-300">{importMessage}</p> : null}
            {importError ? <p className="text-sm text-rose-300">{importError}</p> : null}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
          <p className="text-sm font-semibold text-slate-300">Backup</p>
          <div className="mt-4 flex flex-col gap-3">
            <button onClick={onExportJson} className="rounded-full bg-violet-500 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-400">
              Export full backup
            </button>
            <button onClick={handleChooseJsonFile} className="rounded-full border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-100 hover:border-slate-500">
              Import backup JSON
            </button>
            <input ref={fileInputJsonRef} type="file" accept="application/JSON,.json" onChange={handleImportJsonChange} className="hidden" />
            {importMessage ? <p className="text-sm text-emerald-300">{importMessage}</p> : null}
            {importError ? <p className="text-sm text-rose-300">{importError}</p> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
