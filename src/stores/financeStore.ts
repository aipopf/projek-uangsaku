import { create } from 'zustand';

import * as budgetService from '../services/budgetService';
import * as transactionService from '../services/transactionService';
import type { Budget, Transaction } from '../types/finance';

type FinanceState = {
  transactions: Transaction[];
  budgets: Budget[];
  loading: boolean;
  load: () => Promise<void>;
  add: (transaction: Omit<Transaction, 'createdAt'>) => Promise<void>;
  remove: (id: string) => Promise<void>;
  saveBudget: (category: string, limitAmount: number) => Promise<void>;
};

export const useFinanceStore = create<FinanceState>((set, get) => ({
  transactions: [],
  budgets: [],
  loading: true,
  load: async () => {
    set({ loading: true });
    const [transactions, budgets] = await Promise.all([
      transactionService.listTransactions(),
      budgetService.listBudgets(),
    ]);
    set({ transactions, budgets, loading: false });
  },
  add: async (transaction) => {
    await transactionService.addTransaction(transaction);
    await get().load();
  },
  remove: async (id) => {
    await transactionService.deleteTransaction(id);
    await get().load();
  },
  saveBudget: async (category, limitAmount) => {
    await budgetService.saveBudget(category, limitAmount);
    await get().load();
  },
}));
