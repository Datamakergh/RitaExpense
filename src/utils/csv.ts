import type { Category, Transaction, TransactionType } from '../types';

const HEADER = ['type', 'amount', 'category', 'account', 'date', 'note'];

function quoteCsv(value: string) {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

function parseCsvLine(line: string) {
  const values: string[] = [];
  const regex = /("(?:[^"]|"")*"|[^,]*)(?:,|$)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(line)) !== null) {
    let raw = match[1];
    if (raw.startsWith('"') && raw.endsWith('"')) {
      raw = raw.slice(1, -1).replace(/""/g, '"');
    }
    values.push(raw);
  }
  return values;
}

export function createTransactionCsv(transactions: Transaction[]) {
  const rows = transactions.map((transaction) => {
    return [
      transaction.type,
      transaction.amount.toFixed(2),
      quoteCsv(transaction.category),
      quoteCsv(transaction.account),
      transaction.date,
      quoteCsv(transaction.note ?? ''),
    ].join(',');
  });
  return [HEADER.join(','), ...rows].join('\n');
}

export function parseTransactionsCsv(csv: string) {
  const lines = csv
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length < 2) {
    return [];
  }

  const headers = parseCsvLine(lines[0]);
  const indices = headers.reduce<Record<string, number>>((acc, header, index) => {
    acc[header] = index;
    return acc;
  }, {});

  return lines.slice(1).flatMap((line) => {
    const values = parseCsvLine(line);
    const type = values[indices.type] as TransactionType;
    const amount = Number(values[indices.amount] ?? 0);
    const rawCategory = values[indices.category] || 'Other';
    const category = (['Food', 'Transport', 'Shopping', 'Entertainment', 'Bills', 'Salary', 'Savings', 'Other'].includes(rawCategory)
      ? rawCategory
      : 'Other') as Category;
    const account = values[indices.account] || 'cash';
    const date = values[indices.date] || new Date().toISOString().slice(0, 10);
    const note = values[indices.note]?.trim();

    if ((type !== 'expense' && type !== 'income') || Number.isNaN(amount) || amount <= 0) {
      return [];
    }

    return [
      {
        id: crypto.randomUUID(),
        type,
        amount,
        category,
        account,
        date,
        note: note || undefined,
      },
    ];
  });
}

export function downloadTextFile(text: string, filename: string) {
  const blob = new Blob([text], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
