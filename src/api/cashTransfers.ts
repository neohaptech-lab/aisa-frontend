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
  UserRef,
} from './types';

export interface CashTransfer {
  id: number;
  number: string;
  date: DateString;
  from_cash_account_id: number;
  to_cash_account_id: number;
  amount: MoneyString;
  remarks: string | null;
  status: 'posted' | 'cancelled';
  cancel_reason?: string | null;
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
}

export interface CashTransferInput {
  date: DateString;
  from_cash_account_id: number;
  to_cash_account_id: number;
  amount: MoneyString;
  remarks?: string | null;
}

export const cashTransfersKeys = {
  all: ['cash-transfers'] as const,
  list: (params: ListParams) =>
    [...cashTransfersKeys.all, 'list', params] as const,
};

export function useCashTransfers(params: ListParams = {}) {
  const cleanedSearch = params.search?.trim();
  return useQuery({
    queryKey: cashTransfersKeys.list(params),
    queryFn: async () =>
      (
        await apiClient.get<PaginatedResponse<CashTransfer>>(
          '/cash-transfers',
          {
            params: {
              page: params.page ?? 1,
              page_size: params.page_size ?? 25,
              ...(cleanedSearch ? { search: cleanedSearch } : {}),
              ...(params.sort ? { sort: params.sort } : {}),
            },
          },
        )
      ).data,
    placeholderData: keepPreviousData,
  });
}

export function useCreateCashTransfer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CashTransferInput) =>
      (await apiClient.post<CashTransfer>('/cash-transfers', input)).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: cashTransfersKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['cash-accounts'] });
    },
  });
}

export function useCancelCashTransfer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason: string }) =>
      (
        await apiClient.post<CashTransfer>(`/cash-transfers/${id}/cancel`, {
          reason,
        })
      ).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: cashTransfersKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['cash-accounts'] });
    },
  });
}
