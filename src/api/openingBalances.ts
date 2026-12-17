import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { accountsKeys } from './accounts';
import { apiClient } from './client';
import type { DateString, MoneyString, Ref, WarningOut } from './types';

export type OpeningBalanceStatus = 'draft' | 'posted';

export interface OpeningBalanceLine {
  account_id: number;
  account: Ref;
  debit: MoneyString;
  credit: MoneyString;
}

export interface OpeningBalances {
  as_on: DateString | null;
  status: OpeningBalanceStatus;
  lines: OpeningBalanceLine[];
  total_debit: MoneyString;
  total_credit: MoneyString;
  difference: MoneyString;
  is_balanced: boolean;
  journal_id?: number | null;
  warnings?: WarningOut[];
  version: number;
}

export interface OpeningBalanceLineInput {
  account_id: number;
  debit: MoneyString;
  credit: MoneyString;
}

export interface OpeningBalancesUpdate {
  as_on: DateString;
  lines: OpeningBalanceLineInput[];
  version: number;
}

export const openingBalancesKeys = {
  all: ['opening-balances'] as const,
};

export async function getOpeningBalances(): Promise<OpeningBalances> {
  const response = await apiClient.get<OpeningBalances>('/opening-balances');
  return response.data;
}

export function useOpeningBalances() {
  return useQuery({
    queryKey: openingBalancesKeys.all,
    queryFn: getOpeningBalances,
  });
}

export async function saveOpeningBalances(
  data: OpeningBalancesUpdate,
): Promise<OpeningBalances> {
  const response = await apiClient.put<OpeningBalances>(
    '/opening-balances',
    data,
  );
  return response.data;
}

export function useSaveOpeningBalances() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveOpeningBalances,
    onSuccess: (saved) => {
      queryClient.setQueryData(openingBalancesKeys.all, saved);
      void queryClient.invalidateQueries({ queryKey: openingBalancesKeys.all });
    },
  });
}

export async function postOpeningBalances(): Promise<OpeningBalances> {
  const response = await apiClient.post<OpeningBalances>(
    '/opening-balances/post',
  );
  return response.data;
}

export function usePostOpeningBalances() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: postOpeningBalances,
    onSuccess: (posted) => {
      queryClient.setQueryData(openingBalancesKeys.all, posted);
      void queryClient.invalidateQueries({ queryKey: openingBalancesKeys.all });
      void queryClient.invalidateQueries({ queryKey: accountsKeys.all });
    },
  });
}
