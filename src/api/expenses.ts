import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import type { AccountNature } from './accounts';
import { cashKeys } from './cash';
import { apiClient } from './client';
import { partiesKeys } from './parties';
import type {
  DateString,
  DateTimeString,
  MoneyString,
  PaginatedResponse,
  Ref,
  UserRef,
  WarningOut,
} from './types';

export type ExpensePaymentMode = 'cash' | 'party';
export type ExpenseStatus = 'posted' | 'cancelled';

export interface Expense {
  id: number;
  number: string;
  date: DateString;
  account_id: number;
  account: Ref;
  nature: AccountNature;
  amount: MoneyString;
  payment_mode: ExpensePaymentMode;
  cash_account_id: number | null;
  party_id?: number | null;
  party?: Ref | null;
  template_id?: number | null;
  remarks: string | null;
  status: ExpenseStatus;
  cancel_reason?: string | null;
  warnings?: WarningOut[];
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
}

export interface ExpenseListParams {
  page?: number;
  page_size?: number;
  search?: string;
  sort?: string;
}

export interface CreateExpenseInput {
  date: DateString;
  account_id: number;
  amount: MoneyString;
  payment_mode: ExpensePaymentMode;
  cash_account_id?: number | null;
  party_id?: number | null;
  template_id?: number | null;
  remarks?: string | null;
}

export interface CancelExpenseInput {
  id: number;
  reason: string;
}

export type ExpensePage = PaginatedResponse<Expense>;

export const expensesKeys = {
  all: ['expenses'] as const,
  list: (params: ExpenseListParams) =>
    [...expensesKeys.all, 'list', params] as const,
  detail: (id: number) => [...expensesKeys.all, 'detail', id] as const,
};

export async function getExpenses(
  params: ExpenseListParams = {},
): Promise<ExpensePage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<ExpensePage>('/expenses', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
      ...(params.sort ? { sort: params.sort } : {}),
    },
  });
  return response.data;
}

export function useExpenses(params: ExpenseListParams = {}) {
  return useQuery({
    queryKey: expensesKeys.list(params),
    queryFn: () => getExpenses(params),
    placeholderData: keepPreviousData,
  });
}

export async function getExpense(id: number): Promise<Expense> {
  const response = await apiClient.get<Expense>(`/expenses/${id}`);
  return response.data;
}

export function useExpense(id: number | null, enabled = true) {
  return useQuery({
    queryKey: expensesKeys.detail(id ?? 0),
    queryFn: () => getExpense(id as number),
    enabled: enabled && id !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export async function createExpense(
  input: CreateExpenseInput,
): Promise<Expense> {
  const response = await apiClient.post<Expense>('/expenses', input);
  return response.data;
}

export function useCreateExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createExpense,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: expensesKeys.all });
      void queryClient.invalidateQueries({ queryKey: cashKeys.all });
      void queryClient.invalidateQueries({ queryKey: partiesKeys.all });
    },
  });
}

export async function cancelExpense({
  id,
  reason,
}: CancelExpenseInput): Promise<Expense> {
  const response = await apiClient.post<Expense>(`/expenses/${id}/cancel`, {
    reason,
  });
  return response.data;
}

export function useCancelExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelExpense,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: expensesKeys.all });
      void queryClient.invalidateQueries({ queryKey: cashKeys.all });
      void queryClient.invalidateQueries({ queryKey: partiesKeys.all });
    },
  });
}
