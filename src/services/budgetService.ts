import { getDatabase } from '../db/database';
import type { Budget } from '../types/finance';

type BudgetRow = {
  id: string;
  category: string;
  limit_amount: number;
  period: 'monthly';
};

export async function listBudgets(): Promise<Budget[]> {
  const rows = await getDatabase().getAllAsync<BudgetRow>(
    'SELECT id, category, limit_amount, period FROM budgets ORDER BY category',
  );
  return rows.map((row) => ({
    id: row.id,
    category: row.category,
    limitAmount: row.limit_amount,
    period: row.period,
  }));
}

export async function saveBudget(category: string, limitAmount: number): Promise<void> {
  await getDatabase().runAsync(
    `INSERT INTO budgets (id, category, limit_amount, period) VALUES (?, ?, ?, 'monthly')
     ON CONFLICT(category) DO UPDATE SET limit_amount = excluded.limit_amount`,
    `budget-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    category,
    limitAmount,
  );
}
