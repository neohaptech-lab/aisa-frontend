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
  QuantityString,
  Ref,
  UserRef,
} from './types';

export type PurchaseReturnStatus = 'posted' | 'cancelled';
export type PurchaseReturnSettlementType = 'cash_refund' | 'reduce_payable';

export interface PurchaseReturnLine {
  id: number;
  item_id: number;
  item: Ref;
  quantity: QuantityString;
  unit_price: MoneyString;
  discount_reversed: MoneyString;
  net_amount: MoneyString;
  unit_cost: MoneyString;
}

export interface PurchaseReturnSettlement {
  type: PurchaseReturnSettlementType;
  cash_account_id?: number | null;
}

export interface PurchaseReturn {
  id: number;
  number: string;
  date: DateString;
  supplier_id: number;
  supplier: Ref;
  purchase_id: number | null;
  purchase_number: string | null;
  ref_no?: string | null;
  lines: PurchaseReturnLine[];
  net_total: MoneyString;
  settlement: PurchaseReturnSettlement;
  remarks?: string | null;
  status: PurchaseReturnStatus;
  cancel_reason?: string | null;
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
}

export interface PurchaseReturnLineInput {
  item_id: number;
  purchase_line_id?: number | null;
  quantity: QuantityString;
}

export interface PurchaseReturnInput {
  date: DateString;
  supplier_id: number;
  purchase_id?: number | null;
  ref_no?: string | null;
  lines: PurchaseReturnLineInput[];
  settlement: PurchaseReturnSettlement;
  remarks?: string | null;
}

export type PurchaseReturnPage = PaginatedResponse<PurchaseReturn>;

export const purchaseReturnsKeys = {
  all: ['purchase-returns'] as const,
  list: (params: ListParams) =>
    [...purchaseReturnsKeys.all, 'list', params] as const,
  detail: (id: number) => [...purchaseReturnsKeys.all, 'detail', id] as const,
};

export async function getPurchaseReturns(
  params: ListParams = {},
): Promise<PurchaseReturnPage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<PurchaseReturnPage>(
    '/purchase-returns',
    {
      params: {
        page: params.page ?? 1,
        page_size: params.page_size ?? 25,
        ...(cleanedSearch ? { search: cleanedSearch } : {}),
        ...(params.sort ? { sort: params.sort } : {}),
      },
    },
  );
  return response.data;
}

export function usePurchaseReturns(params: ListParams = {}) {
  return useQuery({
    queryKey: purchaseReturnsKeys.list(params),
    queryFn: () => getPurchaseReturns(params),
    placeholderData: keepPreviousData,
  });
}

export async function getPurchaseReturn(id: number): Promise<PurchaseReturn> {
  const response = await apiClient.get<PurchaseReturn>(
    `/purchase-returns/${id}`,
  );
  return response.data;
}

export function usePurchaseReturn(id: number | null, enabled = true) {
  return useQuery({
    queryKey: purchaseReturnsKeys.detail(id ?? 0),
    queryFn: () => getPurchaseReturn(id as number),
    enabled: enabled && id !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export async function createPurchaseReturn(
  input: PurchaseReturnInput,
): Promise<PurchaseReturn> {
  const response = await apiClient.post<PurchaseReturn>(
    '/purchase-returns',
    input,
  );
  return response.data;
}

export function useCreatePurchaseReturn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPurchaseReturn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: purchaseReturnsKeys.all });
    },
  });
}

export async function cancelPurchaseReturn({
  id,
  reason,
}: {
  id: number;
  reason: string;
}): Promise<PurchaseReturn> {
  const response = await apiClient.post<PurchaseReturn>(
    `/purchase-returns/${id}/cancel`,
    { reason },
  );
  return response.data;
}

export function useCancelPurchaseReturn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelPurchaseReturn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: purchaseReturnsKeys.all });
    },
  });
}
