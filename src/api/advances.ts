import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { apiClient } from './client';
import type {
  DateString,
  DateTimeString,
  ListParams,
  MoneyString,
  PaginatedResponse,
  Ref,
  UserRef,
} from './types';

export type AdvanceKind = 'received' | 'paid';

export interface Advance {
  id: number;
  number: string;
  date: DateString;
  party_id: number;
  party: Ref;
  kind: AdvanceKind;
  amount: MoneyString;
  adjusted: MoneyString;
  refunded: MoneyString;
  balance: MoneyString;
  cash_account_id: number;
  remarks: string | null;
  status: 'posted' | 'cancelled';
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
}

export interface AdvanceInput {
  date: DateString;
  party_id: number;
  kind: AdvanceKind;
  amount: MoneyString;
  cash_account_id: number;
  remarks?: string | null;
}

export interface AdvanceRefundInput {
  date: DateString;
  party_id: number;
  advance_id?: number | null;
  amount: MoneyString;
  cash_account_id: number;
  remarks?: string | null;
}

export const advancesKeys = {
  all: ['advances'] as const,
  list: (params: ListParams) => [...advancesKeys.all, 'list', params] as const,
};

export function useAdvances(params: ListParams = {}) {
  const cleanedSearch = params.search?.trim();
  return useQuery({
    queryKey: advancesKeys.list(params),
    queryFn: async () =>
      (
        await apiClient.get<PaginatedResponse<Advance>>('/advances', {
          params: {
            page: params.page ?? 1,
            page_size: params.page_size ?? 25,
            ...(cleanedSearch ? { search: cleanedSearch } : {}),
            ...(params.sort ? { sort: params.sort } : {}),
          },
        })
      ).data,
    placeholderData: keepPreviousData,
  });
}

export function useCreateAdvance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: AdvanceInput) =>
      (await apiClient.post<Advance>('/advances', input)).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: advancesKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['cash-accounts'] });
    },
  });
}

export function useCreateAdvanceRefund() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: AdvanceRefundInput) =>
      (await apiClient.post('/advance-refunds', input)).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: advancesKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['cash-accounts'] });
    },
  });
}
