import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiClient } from './client';
import type {
  DateTimeString,
  ListParams,
  PaginatedResponse,
  UserRef,
} from './types';

export type AccountType =
  | 'asset'
  | 'liability'
  | 'equity'
  | 'income'
  | 'expense';

export type AccountLevel = 'type' | 'group' | 'ledger';

export type AccountNature = 'direct' | 'indirect';

export interface Account {
  id: number;
  code: string;
  name: string;
  level: AccountLevel;
  account_type: AccountType;
  parent_id: number | null;
  nature: AccountNature | null;
  is_system: boolean;
  is_active: boolean;
  is_postable: boolean;
  party_sub_ledger: boolean;
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
  updated_at?: DateTimeString | null;
}

export interface AccountListParams extends ListParams {
  account_type?: AccountType;
  level?: AccountLevel;
  is_postable?: boolean;
  is_active?: boolean;
  parent_id?: number;
}

export type AccountPage = PaginatedResponse<Account>;

export const accountsKeys = {
  all: ['accounts'] as const,
  list: (params: AccountListParams) =>
    [...accountsKeys.all, 'list', params] as const,
  detail: (accountId: number) =>
    [...accountsKeys.all, 'detail', accountId] as const,
};

export async function getAccounts(
  params: AccountListParams = {},
): Promise<AccountPage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<AccountPage>('/accounts', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
      ...(params.sort ? { sort: params.sort } : {}),
      ...(params.account_type !== undefined
        ? { account_type: params.account_type }
        : {}),
      ...(params.level !== undefined ? { level: params.level } : {}),
      ...(params.is_postable !== undefined
        ? { is_postable: params.is_postable }
        : {}),
      ...(params.is_active !== undefined
        ? { is_active: params.is_active }
        : {}),
      ...(params.parent_id !== undefined
        ? { parent_id: params.parent_id }
        : {}),
    },
  });
  return response.data;
}

export function useAccounts(params: AccountListParams = {}, enabled = true) {
  return useQuery({
    queryKey: accountsKeys.list(params),
    queryFn: () => getAccounts(params),
    enabled,
    placeholderData: keepPreviousData,
  });
}
