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

export type PartnerTransactionType = 'capital_introduced' | 'drawing';
export type PartnerTransactionStatus = 'posted' | 'cancelled';

export const PARTNER_TX_TYPE_LABELS: Record<PartnerTransactionType, string> = {
  capital_introduced: 'Capital introduced',
  drawing: 'Drawing',
};

export interface PartnerTransaction {
  id: number;
  number: string;
  date: DateString;
  partner_id: number;
  partner: { id: number; name: string };
  type: PartnerTransactionType;
  amount: MoneyString;
  cash_account_id: number;
  cash_account: Ref;
  remarks: string | null;
  status: PartnerTransactionStatus;
  cancel_reason: string | null;
  journal_id: number | null;
  reversal_journal_id: number | null;
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
}

export interface PartnerTransactionInput {
  date: DateString;
  partner_id: number;
  type: PartnerTransactionType;
  amount: MoneyString;
  cash_account_id: number;
  remarks: string | null;
}

export interface PartnerTransactionListParams extends ListParams {
  partner_id?: number;
  type?: PartnerTransactionType;
  status?: PartnerTransactionStatus;
}

export const partnerTransactionsKeys = {
  all: ['partner-transactions'] as const,
  list: (params: PartnerTransactionListParams) =>
    [...partnerTransactionsKeys.all, 'list', params] as const,
};

export function usePartnerTransactions(
  params: PartnerTransactionListParams = {},
) {
  const cleanedSearch = params.search?.trim();
  return useQuery({
    queryKey: partnerTransactionsKeys.list(params),
    queryFn: async () =>
      (
        await apiClient.get<PaginatedResponse<PartnerTransaction>>(
          '/partner-transactions',
          {
            params: {
              page: params.page ?? 1,
              page_size: params.page_size ?? 25,
              ...(cleanedSearch ? { search: cleanedSearch } : {}),
              ...(params.partner_id !== undefined
                ? { partner_id: params.partner_id }
                : {}),
              ...(params.type ? { type: params.type } : {}),
              ...(params.status ? { status: params.status } : {}),
              ...(params.from ? { from: params.from } : {}),
              ...(params.to ? { to: params.to } : {}),
            },
          },
        )
      ).data,
    placeholderData: keepPreviousData,
  });
}

export function useCreatePartnerTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: PartnerTransactionInput) =>
      (
        await apiClient.post<PartnerTransaction>(
          '/partner-transactions',
          input,
        )
      ).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: partnerTransactionsKeys.all,
      });
    },
  });
}

export function useCancelPartnerTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason: string }) =>
      (
        await apiClient.post<PartnerTransaction>(
          `/partner-transactions/${id}/cancel`,
          { reason },
        )
      ).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: partnerTransactionsKeys.all,
      });
    },
  });
}
