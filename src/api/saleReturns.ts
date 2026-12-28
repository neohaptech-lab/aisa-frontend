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

export type SaleReturnStatus = 'posted' | 'cancelled';
export type SaleReturnSettlementType =
  | 'cash_refund'
  | 'reduce_receivable'
  | 'to_advance';

export interface SaleReturnLine {
  id: number;
  item_id: number;
  item: Ref;
  quantity: QuantityString;
  unit_price: MoneyString;
  discount_reversed: MoneyString;
  net_amount: MoneyString;
  unit_cost: MoneyString;
  cost_amount: MoneyString;
  is_damaged: boolean;
}

export interface SaleReturnSettlement {
  type: SaleReturnSettlementType;
  cash_account_id?: number | null;
}

export interface SaleReturn {
  id: number;
  number: string;
  date: DateString;
  customer_id: number;
  customer: Ref;
  sale_id: number | null;
  sale_number: string | null;
  ref_no?: string | null;
  lines: SaleReturnLine[];
  net_total: MoneyString;
  settlement: SaleReturnSettlement;
  remarks?: string | null;
  status: SaleReturnStatus;
  cancel_reason?: string | null;
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
}

export interface SaleReturnLineInput {
  item_id: number;
  sale_line_id?: number | null;
  quantity: QuantityString;
  is_damaged?: boolean;
}

export interface SaleReturnInput {
  date: DateString;
  customer_id: number;
  sale_id?: number | null;
  ref_no?: string | null;
  lines: SaleReturnLineInput[];
  settlement: SaleReturnSettlement;
  remarks?: string | null;
}

export type SaleReturnPage = PaginatedResponse<SaleReturn>;

export const saleReturnsKeys = {
  all: ['sale-returns'] as const,
  list: (params: ListParams) =>
    [...saleReturnsKeys.all, 'list', params] as const,
  detail: (id: number) => [...saleReturnsKeys.all, 'detail', id] as const,
};

export async function getSaleReturns(
  params: ListParams = {},
): Promise<SaleReturnPage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<SaleReturnPage>('/sale-returns', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
      ...(params.sort ? { sort: params.sort } : {}),
    },
  });
  return response.data;
}

export function useSaleReturns(params: ListParams = {}) {
  return useQuery({
    queryKey: saleReturnsKeys.list(params),
    queryFn: () => getSaleReturns(params),
    placeholderData: keepPreviousData,
  });
}

export async function getSaleReturn(id: number): Promise<SaleReturn> {
  const response = await apiClient.get<SaleReturn>(`/sale-returns/${id}`);
  return response.data;
}

export function useSaleReturn(id: number | null, enabled = true) {
  return useQuery({
    queryKey: saleReturnsKeys.detail(id ?? 0),
    queryFn: () => getSaleReturn(id as number),
    enabled: enabled && id !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export async function createSaleReturn(
  input: SaleReturnInput,
): Promise<SaleReturn> {
  const response = await apiClient.post<SaleReturn>('/sale-returns', input);
  return response.data;
}

export function useCreateSaleReturn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSaleReturn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: saleReturnsKeys.all });
    },
  });
}

export async function cancelSaleReturn({
  id,
  reason,
}: {
  id: number;
  reason: string;
}): Promise<SaleReturn> {
  const response = await apiClient.post<SaleReturn>(
    `/sale-returns/${id}/cancel`,
    { reason },
  );
  return response.data;
}

export function useCancelSaleReturn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelSaleReturn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: saleReturnsKeys.all });
    },
  });
}
