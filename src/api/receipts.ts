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

export type ReceiptStatus = 'posted' | 'cancelled';
export type AllocationMode = 'oldest_first' | 'manual';

export interface ReceiptAllocation {
  sale_id: number;
  sale_number: string;
  outstanding_before: MoneyString;
  amount: MoneyString;
}

export interface Receipt {
  id: number;
  number: string;
  date: DateString;
  party_id: number;
  party: Ref;
  cash_account_id: number;
  amount: MoneyString;
  discount_allowed: MoneyString;
  allocation_mode: AllocationMode;
  allocations: ReceiptAllocation[];
  excess_to_advance: MoneyString;
  remarks?: string | null;
  status: ReceiptStatus;
  cancel_reason?: string | null;
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
}

export interface ReceiptAllocationInput {
  sale_id: number;
  amount: MoneyString;
}

export interface ReceiptInput {
  date: DateString;
  party_id: number;
  cash_account_id: number;
  amount: MoneyString;
  discount_allowed?: MoneyString;
  allocation_mode?: AllocationMode;
  allocations?: ReceiptAllocationInput[];
  excess_to_advance_confirmed?: boolean;
  remarks?: string | null;
}

export type ReceiptPage = PaginatedResponse<Receipt>;

export const receiptsKeys = {
  all: ['receipts'] as const,
  list: (params: ListParams) => [...receiptsKeys.all, 'list', params] as const,
  detail: (id: number) => [...receiptsKeys.all, 'detail', id] as const,
};

export async function getReceipts(
  params: ListParams = {},
): Promise<ReceiptPage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<ReceiptPage>('/receipts', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
      ...(params.sort ? { sort: params.sort } : {}),
    },
  });
  return response.data;
}

export function useReceipts(params: ListParams = {}) {
  return useQuery({
    queryKey: receiptsKeys.list(params),
    queryFn: () => getReceipts(params),
    placeholderData: keepPreviousData,
  });
}

export async function getReceipt(id: number): Promise<Receipt> {
  const response = await apiClient.get<Receipt>(`/receipts/${id}`);
  return response.data;
}

export function useReceipt(id: number | null, enabled = true) {
  return useQuery({
    queryKey: receiptsKeys.detail(id ?? 0),
    queryFn: () => getReceipt(id as number),
    enabled: enabled && id !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export async function createReceipt(input: ReceiptInput): Promise<Receipt> {
  const response = await apiClient.post<Receipt>('/receipts', input);
  return response.data;
}

export function useCreateReceipt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createReceipt,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: receiptsKeys.all });
    },
  });
}

export async function cancelReceipt({
  id,
  reason,
}: {
  id: number;
  reason: string;
}): Promise<Receipt> {
  const response = await apiClient.post<Receipt>(`/receipts/${id}/cancel`, {
    reason,
  });
  return response.data;
}

export function useCancelReceipt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelReceipt,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: receiptsKeys.all });
    },
  });
}
