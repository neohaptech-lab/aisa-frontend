import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { apiClient } from './client';
import type { AllocationMode } from './receipts';
import type {
  DateString,
  DateTimeString,
  ListParams,
  MoneyString,
  PaginatedResponse,
  Ref,
  UserRef,
} from './types';

export type PaymentStatus = 'posted' | 'cancelled';

export interface PaymentAllocation {
  purchase_id: number;
  purchase_number: string;
  outstanding_before: MoneyString;
  amount: MoneyString;
}

export interface Payment {
  id: number;
  number: string;
  date: DateString;
  party_id: number;
  party: Ref;
  cash_account_id: number;
  amount: MoneyString;
  discount_received: MoneyString;
  allocation_mode: AllocationMode;
  allocations: PaymentAllocation[];
  excess_to_advance: MoneyString;
  remarks?: string | null;
  status: PaymentStatus;
  cancel_reason?: string | null;
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
}

export interface PaymentAllocationInput {
  purchase_id: number;
  amount: MoneyString;
}

export interface PaymentInput {
  date: DateString;
  party_id: number;
  cash_account_id: number;
  amount: MoneyString;
  discount_received?: MoneyString;
  allocation_mode?: AllocationMode;
  allocations?: PaymentAllocationInput[];
  excess_to_advance_confirmed?: boolean;
  remarks?: string | null;
}

export type PaymentPage = PaginatedResponse<Payment>;

export const paymentsKeys = {
  all: ['payments'] as const,
  list: (params: ListParams) => [...paymentsKeys.all, 'list', params] as const,
  detail: (id: number) => [...paymentsKeys.all, 'detail', id] as const,
};

export async function getPayments(
  params: ListParams = {},
): Promise<PaymentPage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<PaymentPage>('/payments', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
      ...(params.sort ? { sort: params.sort } : {}),
    },
  });
  return response.data;
}

export function usePayments(params: ListParams = {}) {
  return useQuery({
    queryKey: paymentsKeys.list(params),
    queryFn: () => getPayments(params),
    placeholderData: keepPreviousData,
  });
}

export async function getPayment(id: number): Promise<Payment> {
  const response = await apiClient.get<Payment>(`/payments/${id}`);
  return response.data;
}

export function usePayment(id: number | null, enabled = true) {
  return useQuery({
    queryKey: paymentsKeys.detail(id ?? 0),
    queryFn: () => getPayment(id as number),
    enabled: enabled && id !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export async function createPayment(input: PaymentInput): Promise<Payment> {
  const response = await apiClient.post<Payment>('/payments', input);
  return response.data;
}

export function useCreatePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPayment,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: paymentsKeys.all });
    },
  });
}

export async function cancelPayment({
  id,
  reason,
}: {
  id: number;
  reason: string;
}): Promise<Payment> {
  const response = await apiClient.post<Payment>(`/payments/${id}/cancel`, {
    reason,
  });
  return response.data;
}

export function useCancelPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelPayment,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: paymentsKeys.all });
    },
  });
}
