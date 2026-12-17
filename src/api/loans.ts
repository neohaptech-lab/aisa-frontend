import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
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

export type LoanDirection = 'given' | 'taken';
export type LoanStatus = 'posted' | 'cancelled';

export interface LoanRepayment {
  id: number;
  number: string;
  loan_id?: number;
  date: DateString;
  amount: MoneyString;
  cash_account_id: number;
  remarks?: string | null;
  status?: LoanStatus;
  warnings?: WarningOut[];
}

export interface Loan {
  id: number;
  number: string;
  direction: LoanDirection;
  date: DateString;
  party_id: number;
  party: Ref;
  amount: MoneyString;
  repaid: MoneyString;
  written_off: MoneyString;
  outstanding: MoneyString;
  expected_repayment_date: DateString | null;
  is_overdue: boolean;
  cash_account_id: number;
  remarks?: string | null;
  status: LoanStatus;
  cancel_reason?: string | null;
  repayments: LoanRepayment[];
  warnings?: WarningOut[];
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
}

export interface LoanListParams {
  page?: number;
  page_size?: number;
  search?: string;
  sort?: string;
}

export interface CreateLoanInput {
  direction: LoanDirection;
  date: DateString;
  party_id: number;
  amount: MoneyString;
  cash_account_id: number;
  expected_repayment_date?: DateString | null;
  remarks?: string | null;
}

export interface CreateLoanRepaymentInput {
  loan_id: number;
  date: DateString;
  amount: MoneyString;
  cash_account_id: number;
  remarks?: string | null;
}

export interface WriteOffLoanInput {
  loan_id: number;
  date: DateString;
  account_id: number;
  reason: string;
}

export interface CancelLoanInput {
  id: number;
  reason: string;
}

export type LoanPage = PaginatedResponse<Loan>;

export const loansKeys = {
  all: ['loans'] as const,
  list: (params: LoanListParams) => [...loansKeys.all, 'list', params] as const,
  detail: (id: number) => [...loansKeys.all, 'detail', id] as const,
};

export async function getLoans(params: LoanListParams = {}): Promise<LoanPage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<LoanPage>('/loans', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
      ...(params.sort ? { sort: params.sort } : {}),
    },
  });
  return response.data;
}

export function useLoans(params: LoanListParams = {}) {
  return useQuery({
    queryKey: loansKeys.list(params),
    queryFn: () => getLoans(params),
    placeholderData: keepPreviousData,
  });
}

export async function getLoan(id: number): Promise<Loan> {
  const response = await apiClient.get<Loan>(`/loans/${id}`);
  return response.data;
}

export function useLoan(id: number | null, enabled = true) {
  return useQuery({
    queryKey: loansKeys.detail(id ?? 0),
    queryFn: () => getLoan(id as number),
    enabled: enabled && id !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export async function createLoan(input: CreateLoanInput): Promise<Loan> {
  const response = await apiClient.post<Loan>('/loans', input);
  return response.data;
}

export function useCreateLoan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createLoan,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: loansKeys.all });
      void queryClient.invalidateQueries({ queryKey: cashKeys.all });
      void queryClient.invalidateQueries({ queryKey: partiesKeys.all });
    },
  });
}

export async function createLoanRepayment({
  loan_id,
  ...body
}: CreateLoanRepaymentInput): Promise<LoanRepayment> {
  const response = await apiClient.post<LoanRepayment>(
    `/loans/${loan_id}/repayments`,
    body,
  );
  return response.data;
}

export function useCreateLoanRepayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createLoanRepayment,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: loansKeys.all });
      void queryClient.invalidateQueries({ queryKey: cashKeys.all });
      void queryClient.invalidateQueries({ queryKey: partiesKeys.all });
    },
  });
}

export async function writeOffLoan({
  loan_id,
  ...body
}: WriteOffLoanInput): Promise<Loan> {
  const response = await apiClient.post<Loan>(
    `/loans/${loan_id}/write-off`,
    body,
  );
  return response.data;
}

export function useWriteOffLoan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: writeOffLoan,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: loansKeys.all });
      void queryClient.invalidateQueries({ queryKey: partiesKeys.all });
    },
  });
}

export async function cancelLoan({
  id,
  reason,
}: CancelLoanInput): Promise<Loan> {
  const response = await apiClient.post<Loan>(`/loans/${id}/cancel`, {
    reason,
  });
  return response.data;
}

export function useCancelLoan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelLoan,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: loansKeys.all });
      void queryClient.invalidateQueries({ queryKey: cashKeys.all });
      void queryClient.invalidateQueries({ queryKey: partiesKeys.all });
    },
  });
}
