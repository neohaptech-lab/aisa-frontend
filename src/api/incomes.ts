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

export type IncomeReceiptMode = 'cash' | 'party';
export type IncomeStatus = 'posted' | 'cancelled';

export interface Income {
  id: number;
  number: string;
  date: DateString;
  account_id: number;
  account: Ref;
  nature: AccountNature;
  amount: MoneyString;
  receipt_mode: IncomeReceiptMode;
  cash_account_id: number | null;
  party_id?: number | null;
  party?: Ref | null;
  remarks: string | null;
  status: IncomeStatus;
  cancel_reason?: string | null;
  warnings?: WarningOut[];
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
}

export interface IncomeListParams {
  page?: number;
  page_size?: number;
  search?: string;
  sort?: string;
}

export interface CreateIncomeInput {
  date: DateString;
  account_id: number;
  amount: MoneyString;
  receipt_mode: IncomeReceiptMode;
  cash_account_id?: number | null;
  party_id?: number | null;
  remarks?: string | null;
}

export interface CancelIncomeInput {
  id: number;
  reason: string;
}

export type IncomePage = PaginatedResponse<Income>;

export const incomesKeys = {
  all: ['incomes'] as const,
  list: (params: IncomeListParams) =>
    [...incomesKeys.all, 'list', params] as const,
  detail: (id: number) => [...incomesKeys.all, 'detail', id] as const,
};

export async function getIncomes(
  params: IncomeListParams = {},
): Promise<IncomePage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<IncomePage>('/incomes', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
      ...(params.sort ? { sort: params.sort } : {}),
    },
  });
  return response.data;
}

export function useIncomes(params: IncomeListParams = {}) {
  return useQuery({
    queryKey: incomesKeys.list(params),
    queryFn: () => getIncomes(params),
    placeholderData: keepPreviousData,
  });
}

export async function getIncome(id: number): Promise<Income> {
  const response = await apiClient.get<Income>(`/incomes/${id}`);
  return response.data;
}

export function useIncome(id: number | null, enabled = true) {
  return useQuery({
    queryKey: incomesKeys.detail(id ?? 0),
    queryFn: () => getIncome(id as number),
    enabled: enabled && id !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export async function createIncome(input: CreateIncomeInput): Promise<Income> {
  const response = await apiClient.post<Income>('/incomes', input);
  return response.data;
}

export function useCreateIncome() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createIncome,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: incomesKeys.all });
      void queryClient.invalidateQueries({ queryKey: cashKeys.all });
      void queryClient.invalidateQueries({ queryKey: partiesKeys.all });
    },
  });
}

export async function cancelIncome({
  id,
  reason,
}: CancelIncomeInput): Promise<Income> {
  const response = await apiClient.post<Income>(`/incomes/${id}/cancel`, {
    reason,
  });
  return response.data;
}

export function useCancelIncome() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelIncome,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: incomesKeys.all });
      void queryClient.invalidateQueries({ queryKey: cashKeys.all });
      void queryClient.invalidateQueries({ queryKey: partiesKeys.all });
    },
  });
}
