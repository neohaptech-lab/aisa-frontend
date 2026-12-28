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
  UserRef,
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

export interface PartyWarning {
  code: string;
  message: string;
  line?: number | null;
}

export interface Party {
  id: number;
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
  balances: PartyBalances;
  warnings?: PartyWarning[];
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
  updated_at: DateTimeString | null;
}

export interface PartyInput {
  code?: string | null;
  legacy_code?: string | null;
  name: string;
  is_customer: boolean;
  is_supplier: boolean;
  is_loan_party: boolean;
  phone?: string | null;
  cnic?: string | null;
  address?: string | null;
  credit_limit?: string | null;
  opening_balance: string;
  opening_side: 'debit' | 'credit';
}

export interface PartyUpdate extends PartyInput {
  version: number;
}

export interface DuplicateMatch {
  id: number;
  code: string;
  name: string;
  matched_on: 'phone' | 'cnic';
}

export interface DuplicateCheckParams {
  phone?: string;
  cnic?: string;
  exclude_id?: number;
}

export interface DuplicateCheckResponse {
  matches: DuplicateMatch[];
}

export interface PartyListParams extends ListParams {
  is_customer?: boolean;
  is_supplier?: boolean;
  is_loan_party?: boolean;
  is_active?: boolean;
}

export type PartyPage = PaginatedResponse<Party>;

export type PartyOutstandingKind = 'sale' | 'purchase';

export interface PartyOutstandingItem {
  document_type: string;
  document_id: number;
  number: string;
  date: string;
  total: MoneyString;
  outstanding: MoneyString;
  age_days: number;
}

export const partiesKeys = {
  all: ['parties'] as const,
  list: (params: PartyListParams) => [...partiesKeys.all, 'list', params] as const,
  detail: (partyId: number) => [...partiesKeys.all, 'detail', partyId] as const,
  balances: (partyId: number) =>
    [...partiesKeys.all, 'balances', partyId] as const,
  outstanding: (partyId: number, kind: PartyOutstandingKind) =>
    [...partiesKeys.all, 'outstanding', partyId, kind] as const,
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

export async function getParty(partyId: number): Promise<Party> {
  const response = await apiClient.get<Party>(`/parties/${partyId}`);
  return response.data;
}

export function useParty(partyId: number | null, enabled = true) {
  return useQuery({
    queryKey: partiesKeys.detail(partyId ?? 0),
    queryFn: () => getParty(partyId as number),
    enabled: enabled && partyId !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export async function createParty(input: PartyInput): Promise<Party> {
  const response = await apiClient.post<Party>('/parties', input);
  return response.data;
}

export function useCreateParty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createParty,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: partiesKeys.all });
    },
  });
}

export async function updateParty({
  id,
  data,
}: {
  id: number;
  data: PartyUpdate;
}): Promise<Party> {
  const response = await apiClient.put<Party>(`/parties/${id}`, data);
  return response.data;
}

export function useUpdateParty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateParty,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: partiesKeys.all });
    },
  });
}

export async function deactivateParty(partyId: number): Promise<Party> {
  const response = await apiClient.post<Party>(`/parties/${partyId}/deactivate`);
  return response.data;
}

export function useDeactivateParty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deactivateParty,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: partiesKeys.all });
    },
  });
}

export async function activateParty(partyId: number): Promise<Party> {
  const response = await apiClient.post<Party>(`/parties/${partyId}/activate`);
  return response.data;
}

export function useActivateParty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: activateParty,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: partiesKeys.all });
    },
  });
}

export async function checkDuplicateParty(
  params: DuplicateCheckParams,
): Promise<DuplicateCheckResponse> {
  const cleanedPhone = params.phone?.trim();
  const cleanedCnic = params.cnic?.trim();
  const response = await apiClient.get<DuplicateCheckResponse>(
    '/parties/check-duplicate',
    {
      params: {
        ...(cleanedPhone ? { phone: cleanedPhone } : {}),
        ...(cleanedCnic ? { cnic: cleanedCnic } : {}),
        ...(params.exclude_id !== undefined
          ? { exclude_id: params.exclude_id }
          : {}),
      },
    },
  );
  return response.data;
}

export function useCheckDuplicateParty() {
  return useMutation({
    mutationFn: checkDuplicateParty,
  });
}

export async function getPartyBalances(partyId: number): Promise<PartyBalances> {
  const response = await apiClient.get<PartyBalances>(
    `/parties/${partyId}/balances`,
  );
  return response.data;
}

export function usePartyBalances(partyId: number | null, enabled = true) {
  return useQuery({
    queryKey: partiesKeys.balances(partyId ?? 0),
    queryFn: () => getPartyBalances(partyId as number),
    enabled: enabled && partyId !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export async function getPartyOutstanding(
  partyId: number,
  kind: PartyOutstandingKind = 'sale',
): Promise<PartyOutstandingItem[]> {
  const response = await apiClient.get<PartyOutstandingItem[]>(
    `/parties/${partyId}/outstanding`,
    { params: { kind } },
  );
  return response.data;
}

export function usePartyOutstanding(
  partyId: number | null,
  kind: PartyOutstandingKind = 'sale',
  enabled = true,
) {
  return useQuery({
    queryKey: partiesKeys.outstanding(partyId ?? 0, kind),
    queryFn: () => getPartyOutstanding(partyId as number, kind),
    enabled: enabled && partyId !== null,
    staleTime: 0,
    gcTime: 0,
  });
}
