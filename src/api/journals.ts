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
  WarningOut,
} from './types';

export type JournalStatus = 'posted' | 'cancelled' | 'pending_approval';

export type JournalSource =
  | 'manual'
  | 'sale'
  | 'sale_return'
  | 'purchase'
  | 'purchase_return'
  | 'receipt'
  | 'payment'
  | 'advance'
  | 'advance_refund'
  | 'cash_transfer'
  | 'set_off'
  | 'loan'
  | 'loan_repayment'
  | 'expense'
  | 'income'
  | 'stock_adjustment'
  | 'opening'
  | 'commission'
  | 'donation'
  | 'partner'
  | 'closing'
  | 'reversal';

export interface JournalLine {
  id: number;
  line_no: number;
  account_id: number;
  account: Ref;
  party_id: number | null;
  party?: Ref | null;
  debit: MoneyString;
  credit: MoneyString;
  remarks: string | null;
}

export interface Journal {
  id: number;
  version: number;
  created_at: DateTimeString;
  created_by?: UserRef | null;
  updated_at?: DateTimeString | null;
  number: string;
  date: DateString;
  narration: string;
  ref_no: string | null;
  source: JournalSource;
  source_id: number | null;
  source_ref: string | null;
  reverses_id: number | null;
  reversed_by_id: number | null;
  status: JournalStatus;
  cancel_reason: string | null;
  approved_at: DateTimeString | null;
  lines: JournalLine[];
  total_debit: MoneyString;
  total_credit: MoneyString;
  warnings?: WarningOut[];
}

export interface JournalLineInput {
  account_id: number;
  party_id?: number | null;
  debit?: MoneyString;
  credit?: MoneyString;
  remarks?: string | null;
}

export interface JournalInput {
  date: DateString;
  narration: string;
  ref_no?: string | null;
  lines: JournalLineInput[];
}

export interface JournalListParams extends ListParams {
  source?: JournalSource;
  account_id?: number;
  status?: JournalStatus;
}

export type JournalPage = PaginatedResponse<Journal>;

export const journalsKeys = {
  all: ['journals'] as const,
  list: (params: JournalListParams) =>
    [...journalsKeys.all, 'list', params] as const,
  detail: (id: number) => [...journalsKeys.all, 'detail', id] as const,
};

export async function getJournals(
  params: JournalListParams = {},
): Promise<JournalPage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<JournalPage>('/journals', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
      ...(params.sort ? { sort: params.sort } : {}),
      ...(params.from ? { from: params.from } : {}),
      ...(params.to ? { to: params.to } : {}),
      ...(params.source ? { source: params.source } : {}),
      ...(params.account_id !== undefined
        ? { account_id: params.account_id }
        : {}),
      ...(params.status ? { status: params.status } : {}),
    },
  });
  return response.data;
}

export function useJournals(params: JournalListParams = {}) {
  return useQuery({
    queryKey: journalsKeys.list(params),
    queryFn: () => getJournals(params),
    placeholderData: keepPreviousData,
  });
}

export async function getJournal(id: number): Promise<Journal> {
  const response = await apiClient.get<Journal>(`/journals/${id}`);
  return response.data;
}

export function useJournal(id: number | null, enabled = true) {
  return useQuery({
    queryKey: journalsKeys.detail(id ?? 0),
    queryFn: () => getJournal(id as number),
    enabled: enabled && id !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export async function createJournal(input: JournalInput): Promise<Journal> {
  const response = await apiClient.post<Journal>('/journals', input);
  return response.data;
}

export function useCreateJournal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createJournal,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: journalsKeys.all });
    },
  });
}

export async function approveJournal(id: number): Promise<Journal> {
  const response = await apiClient.post<Journal>(`/journals/${id}/approve`);
  return response.data;
}

export function useApproveJournal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: approveJournal,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: journalsKeys.all });
    },
  });
}

export async function reverseJournal({
  id,
  reason,
  date,
}: {
  id: number;
  reason: string;
  date?: DateString | null;
}): Promise<Journal> {
  const response = await apiClient.post<Journal>(`/journals/${id}/reverse`, {
    reason,
    ...(date ? { date } : {}),
  });
  return response.data;
}

export function useReverseJournal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: reverseJournal,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: journalsKeys.all });
    },
  });
}
