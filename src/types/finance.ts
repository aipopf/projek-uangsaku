export type TransactionType = 'income' | 'expense';

export type Transaction = {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  account: string;
  note: string;
  date: string;
  createdAt: string;
};

export type Budget = {
  id: string;
  category: string;
  limitAmount: number;
  period: 'monthly';
};
