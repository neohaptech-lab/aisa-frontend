import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { apiClient } from './client';
import type {
  DateTimeString,
  ListParams,
  MoneyString,
  PaginatedResponse,
  Ref,
  UserRef,
} from './types';

export type CashAccountKind = 'cash' | 'bank' | 'wallet';

export const CASH_KIND_LABELS: Record<CashAccountKind, string> = {
  cash: 'Cash',
  bank: 'Bank',
  wallet: 'Wallet',
};

export interface CashAccount {
  id: number;
  name: string;
  kind: CashAccountKind;
  bank_name?: string | null;
  account_number?: string | null;
  account: Ref;
  balance: MoneyString;
  is_active: boolean;
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
}

export interface CashAccountInput {
  name: string;
  kind: CashAccountKind;
  bank_name?: string | null;
  account_number?: string | null;
}

export interface CashAccountUpdate extends CashAccountInput {
  version: number;
}

export type CashAccountPage = PaginatedResponse<CashAccount>;

export const cashKeys = {
  all: ['cash-accounts'] as const,
  list: (params: ListParams) => [...cashKeys.all, 'list', params] as const,
  detail: (id: number) => [...cashKeys.all, 'detail', id] as const,
  options: () => [...cashKeys.all, 'options'] as const,
};

export async function getCashAccounts(
  params: ListParams = {},
): Promise<CashAccountPage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<CashAccountPage>('/cash-accounts', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
      ...(params.sort ? { sort: params.sort } : {}),
    },
  });
  return response.data;
}

export function useCashAccountList(params: ListParams = {}) {
  return useQuery({
    queryKey: cashKeys.list(params),
    queryFn: () => getCashAccounts(params),
    placeholderData: keepPreviousData,
  });
}

/** All cash/bank accounts (active and inactive), e.g. to show names in lists. */
export function useAllCashAccounts() {
  return useQuery({
    queryKey: [...cashKeys.options(), 'all'],
    queryFn: async () => (await getCashAccounts({ page_size: 100 })).items,
  });
}

/** Active cash/bank accounts for use in Selects. */
export function useCashAccounts() {
  return useQuery({
    queryKey: [...cashKeys.options(), 'active'],
    queryFn: async () =>
      (await getCashAccounts({ page_size: 100 })).items.filter(
        (account) => account.is_active,
      ),
  });
}

export function useCashAccount(id: number | null, enabled = true) {
  return useQuery({
    queryKey: cashKeys.detail(id ?? 0),
    queryFn: async () =>
      (await apiClient.get<CashAccount>(`/cash-accounts/${id}`)).data,
    enabled: enabled && id !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export function useCreateCashAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CashAccountInput) =>
      (await apiClient.post<CashAccount>('/cash-accounts', input)).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: cashKeys.all });
    },
  });
}

export function useUpdateCashAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: CashAccountUpdate;
    }) => (await apiClient.put<CashAccount>(`/cash-accounts/${id}`, data)).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: cashKeys.all });
    },
  });
}

export function useActivateCashAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) =>
      (await apiClient.post(`/cash-accounts/${id}/activate`)).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: cashKeys.all });
    },
  });
}

export function useDeactivateCashAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) =>
      (await apiClient.post(`/cash-accounts/${id}/deactivate`)).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: cashKeys.all });
    },
  });
}
