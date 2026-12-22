import { http } from '@/shared/http';

export interface TransactionInput {
  label: string;
  prefix: string;
  needsMember: boolean;
  needsAmount: boolean;
  active: boolean;
}

export interface TransactionType extends TransactionInput {
  code: string;
}

/** Every call needs the maintenance PIN and gives back the complete list. */
export function createTransactionsApi(pin: () => string) {
  const headers = () => ({ 'x-maintenance-pin': encodeURIComponent(pin()) });
  return {
    list: () => http.get<TransactionType[]>('/transactions', headers()),
    create: (input: TransactionInput) =>
      http.post<TransactionType[]>('/transactions', input, headers()),
    update: (code: string, input: TransactionInput) =>
      http.put<TransactionType[]>(`/transactions/${code}`, input, headers()),
    reorder: (codes: string[]) =>
      http.put<TransactionType[]>('/transactions/order', { codes }, headers()),
  };
}
