import type { Category } from '../categories/types';

export type TxType = 'entrata' | 'spesa';

export type Transaction = {
  id: number;
  type: TxType;
  description: string;
  amount: number;
  date: string;
  category?: Category;
  notes?: string | null; // assente nell'elenco: arriva solo dal dettaglio
};
