import * as SQLite from 'expo-sqlite';

let database: SQLite.SQLiteDatabase | null = null;

function dateOffset(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export async function initializeDatabase(): Promise<void> {
  if (database) return;

  database = await SQLite.openDatabaseAsync('keuanganku.db');
  await database.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      amount INTEGER NOT NULL CHECK (amount > 0),
      type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
      category TEXT NOT NULL,
      account TEXT NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      date TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS budgets (
      id TEXT PRIMARY KEY NOT NULL,
      category TEXT NOT NULL UNIQUE,
      limit_amount INTEGER NOT NULL CHECK (limit_amount > 0),
      period TEXT NOT NULL DEFAULT 'monthly'
    );
  `);

  const transactionCount = await database.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) AS count FROM transactions',
  );
  if (transactionCount?.count === 0) {
    const now = new Date().toISOString();
    const examples = [
      ['tx-1', 'Makan siang', 25000, 'expense', 'Makan & minum', 'Tunai', 'Nasi ayam + es teh di dekat kampus.', dateOffset(0)],
      ['tx-2', 'TransJakarta', 15000, 'expense', 'Transportasi', 'Tunai', '', dateOffset(0)],
      ['tx-3', 'Kopi sore', 28000, 'expense', 'Makan & minum', 'Rekening BCA', '', dateOffset(1)],
      ['tx-4', 'Honor freelance', 1000000, 'income', 'Freelance', 'Rekening BCA', 'Desain poster acara kampus', dateOffset(2)],
      ['tx-5', 'Belanja minimarket', 67000, 'expense', 'Belanja', 'Kartu debit', '', dateOffset(3)],
    ] as const;

    await database.withTransactionAsync(async () => {
      for (const [id, title, amount, type, category, account, note, date] of examples) {
        await database!.runAsync(
          `INSERT OR IGNORE INTO transactions
           (id, title, amount, type, category, account, note, date, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          id,
          title,
          amount,
          type,
          category,
          account,
          note,
          date,
          now,
        );
      }
    });
  }

  const budgetCount = await database.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) AS count FROM budgets',
  );
  if (budgetCount?.count === 0) {
    await database.runAsync(
      'INSERT OR IGNORE INTO budgets (id, category, limit_amount, period) VALUES (?, ?, ?, ?)',
      'budget-food',
      'Makan & minum',
      800000,
      'monthly',
    );
    await database.runAsync(
      'INSERT OR IGNORE INTO budgets (id, category, limit_amount, period) VALUES (?, ?, ?, ?)',
      'budget-transport',
      'Transportasi',
      400000,
      'monthly',
    );
  }
}

export function getDatabase(): SQLite.SQLiteDatabase {
  if (!database) {
    throw new Error('Basis data belum siap. Coba buka ulang aplikasi.');
  }
  return database;
}
