import { getDatabase } from '../db/database';
import type { Transaction } from '../types/finance';

type TransactionRow = {
  id: string;
  title: string;
  amount: number;
  type: Transaction['type'];
  category: string;
  account: string;
  note: string;
  date: string;
  created_at: string;
};

function fromRow(row: TransactionRow): Transaction {
  return {
    id: row.id,
    title: row.title,
    amount: row.amount,
    type: row.type,
    category: row.category,
    account: row.account,
    note: row.note,
    date: row.date,
    createdAt: row.created_at,
  };
}

export async function listTransactions(): Promise<Transaction[]> {
  const rows = await getDatabase().getAllAsync<TransactionRow>(
    `SELECT id, title, amount, type, category, account, note, date, created_at
     FROM transactions ORDER BY date DESC, created_at DESC`,
  );
  return rows.map(fromRow);
}

export async function findTransaction(id: string): Promise<Transaction | null> {
  const row = await getDatabase().getFirstAsync<TransactionRow>(
    `SELECT id, title, amount, type, category, account, note, date, created_at
     FROM transactions WHERE id = ?`,
    id,
  );
  return row ? fromRow(row) : null;
}

export async function addTransaction(
  transaction: Omit<Transaction, 'createdAt'>,
): Promise<void> {
  await getDatabase().runAsync(
    `INSERT INTO transactions
     (id, title, amount, type, category, account, note, date, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    transaction.id,
    transaction.title,
    transaction.amount,
    transaction.type,
    transaction.category,
    transaction.account,
    transaction.note,
    transaction.date,
    new Date().toISOString(),
  );
}

export async function deleteTransaction(id: string): Promise<void> {
  await getDatabase().runAsync('DELETE FROM transactions WHERE id = ?', id);
}
