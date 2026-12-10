import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiClient } from './client';
import type {
  DateTimeString,
  ListParams,
  MoneyString,
  PaginatedResponse,
  UserRef,
  WarningOut,
} from './types';

export type BalanceSide = 'debit' | 'credit';

export interface PartyBalances {
  receivable: MoneyString;
  payable: MoneyString;
  advance_received: MoneyString;
  advance_paid: MoneyString;
  loan_given: MoneyString;
  loan_taken: MoneyString;
  net: MoneyString;
  net_side: BalanceSide;
}

export interface Party {
  id: number;
  version: number;
  code: string;
  legacy_code: string | null;
  name: string;
  is_customer: boolean;
  is_supplier: boolean;
  is_loan_party: boolean;
  is_walk_in: boolean;
  phone: string | null;
  cnic: string | null;
  address: string | null;
  credit_limit: MoneyString | null;
  opening_balance: MoneyString;
  opening_side: BalanceSide;
  opening_journal_id: number | null;
  is_active: boolean;
  created_at: DateTimeString;
  created_by: UserRef | null;
  updated_at: DateTimeString | null;
  balances: PartyBalances;
  warnings?: WarningOut[];
}

export interface PartyListParams extends ListParams {
  is_customer?: boolean;
  is_supplier?: boolean;
  is_loan_party?: boolean;
  is_active?: boolean;
}

export type PartyPage = PaginatedResponse<Party>;

export const partiesKeys = {
  all: ['parties'] as const,
  list: (params: PartyListParams) => [...partiesKeys.all, 'list', params] as const,
};

export async function getParties(
  params: PartyListParams = {},
): Promise<PartyPage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<PartyPage>('/parties', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
      ...(params.sort ? { sort: params.sort } : {}),
      ...(params.is_customer !== undefined
        ? { is_customer: params.is_customer }
        : {}),
      ...(params.is_supplier !== undefined
        ? { is_supplier: params.is_supplier }
        : {}),
      ...(params.is_loan_party !== undefined
        ? { is_loan_party: params.is_loan_party }
        : {}),
      ...(params.is_active !== undefined
        ? { is_active: params.is_active }
        : {}),
    },
  });
  return response.data;
}

export function useParties(params: PartyListParams = {}) {
  return useQuery({
    queryKey: partiesKeys.list(params),
    queryFn: () => getParties(params),
    placeholderData: keepPreviousData,
  });
}
