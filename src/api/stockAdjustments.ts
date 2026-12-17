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
  MoneyString,
  PaginatedResponse,
  QuantityString,
  Ref,
  UserRef,
} from './types';

export type AdjustmentReason =
  | 'damage'
  | 'loss'
  | 'shortage'
  | 'excess'
  | 'count_correction'
  | 'other';

export type AdjustmentDirection = 'increase' | 'decrease';

export interface StockAdjustmentLine {
  item_id: number;
  item: Ref;
  direction: AdjustmentDirection;
  quantity: QuantityString;
  unit_cost: MoneyString;
  amount: MoneyString;
}

export interface StockAdjustment {
  id: number;
  number: string;
  date: DateString;
  reason: AdjustmentReason;
  remarks: string;
  lines: StockAdjustmentLine[];
  total_increase: MoneyString;
  total_decrease: MoneyString;
  status: 'posted' | 'cancelled';
  cancel_reason?: string | null;
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
}

export interface StockAdjustmentLineInput {
  item_id: number;
  direction: AdjustmentDirection;
  quantity: QuantityString;
}

export interface StockAdjustmentInput {
  date: DateString;
  reason: AdjustmentReason;
  remarks: string;
  lines: StockAdjustmentLineInput[];
}

export interface StockAdjustmentListParams {
  page?: number;
  page_size?: number;
  search?: string;
}

export const ADJUSTMENT_REASON_LABELS: Record<AdjustmentReason, string> = {
  damage: 'Damage',
  loss: 'Loss',
  shortage: 'Shortage',
  excess: 'Excess',
  count_correction: 'Count correction',
  other: 'Other',
};

export const stockAdjustmentsKeys = {
  all: ['stock-adjustments'] as const,
  list: (params: StockAdjustmentListParams) =>
    ['stock-adjustments', 'list', params] as const,
  detail: (id: number) => ['stock-adjustments', 'detail', id] as const,
};

export async function getStockAdjustments(
  params: StockAdjustmentListParams = {},
): Promise<PaginatedResponse<StockAdjustment>> {
  const search = params.search?.trim();
  const response = await apiClient.get<PaginatedResponse<StockAdjustment>>(
    '/stock/adjustments',
    {
      params: {
        page: params.page ?? 1,
        page_size: params.page_size ?? 25,
        ...(search ? { search } : {}),
      },
    },
  );
  return response.data;
}

export function useStockAdjustments(params: StockAdjustmentListParams = {}) {
  return useQuery({
    queryKey: stockAdjustmentsKeys.list(params),
    queryFn: () => getStockAdjustments(params),
    placeholderData: keepPreviousData,
  });
}

export async function getStockAdjustment(id: number): Promise<StockAdjustment> {
  const response = await apiClient.get<StockAdjustment>(
    `/stock/adjustments/${id}`,
  );
  return response.data;
}

export function useStockAdjustment(id: number | null, enabled = true) {
  return useQuery({
    queryKey: stockAdjustmentsKeys.detail(id ?? 0),
    queryFn: () => getStockAdjustment(id as number),
    enabled: enabled && id !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export function useCreateStockAdjustment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: StockAdjustmentInput) => {
      const response = await apiClient.post<StockAdjustment>(
        '/stock/adjustments',
        input,
      );
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: stockAdjustmentsKeys.all });
    },
  });
}

export function useCancelStockAdjustment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason: string }) => {
      const response = await apiClient.post<StockAdjustment>(
        `/stock/adjustments/${id}/cancel`,
        { reason },
      );
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: stockAdjustmentsKeys.all });
    },
  });
}
