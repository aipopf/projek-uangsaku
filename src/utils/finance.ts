import type { Transaction } from '../types/finance';
import { localDateString } from './format';

export function currentMonthTransactions(transactions: Transaction[]): Transaction[] {
  const month = localDateString().slice(0, 7);
  return transactions.filter((transaction) => transaction.date.startsWith(month));
}

export function totalForType(transactions: Transaction[], type: Transaction['type']): number {
  return transactions.reduce(
    (total, transaction) => total + (transaction.type === type ? transaction.amount : 0),
    0,
  );
}

export function spendingByCategory(transactions: Transaction[]): Array<{ category: string; amount: number }> {
  const totals = new Map<string, number>();
  for (const transaction of transactions) {
    if (transaction.type === 'expense') {
      totals.set(transaction.category, (totals.get(transaction.category) ?? 0) + transaction.amount);
    }
  }
  return [...totals.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((left, right) => right.amount - left.amount);
}
