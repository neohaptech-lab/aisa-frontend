import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { apiClient } from './client';
import type { StockAdjustment } from './stockAdjustments';
import type {
  DateString,
  DateTimeString,
  PaginatedResponse,
  QuantityString,
  Ref,
  UserRef,
} from './types';

export type StockCountStatus = 'counting' | 'confirmed';

export interface StockCountLine {
  item_id: number;
  item: Ref;
  system_quantity: QuantityString;
  counted_quantity: QuantityString;
  difference: QuantityString;
}

export interface StockCount {
  id: number;
  date: DateString;
  status: StockCountStatus;
  lines: StockCountLine[];
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
}

export interface StockCountLineInput {
  item_id: number;
  counted_quantity: QuantityString;
}

export interface StockCountInput {
  date: DateString;
  category_id: number | null;
  lines: StockCountLineInput[];
}

export interface StockCountUpdate extends StockCountInput {
  version: number;
}

export interface StockCountListParams {
  page?: number;
  page_size?: number;
  search?: string;
}

export interface StockCountConfirmResult {
  count_id: number;
  status: StockCountStatus;
  adjustment: StockAdjustment | null;
}

export const stockCountsKeys = {
  all: ['stock-counts'] as const,
  list: (params: StockCountListParams) =>
    ['stock-counts', 'list', params] as const,
  detail: (id: number) => ['stock-counts', 'detail', id] as const,
};

export async function getStockCounts(
  params: StockCountListParams = {},
): Promise<PaginatedResponse<StockCount>> {
  const search = params.search?.trim();
  const response = await apiClient.get<PaginatedResponse<StockCount>>(
    '/stock/counts',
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

export function useStockCounts(params: StockCountListParams = {}) {
  return useQuery({
    queryKey: stockCountsKeys.list(params),
    queryFn: () => getStockCounts(params),
    placeholderData: keepPreviousData,
  });
}

export async function getStockCount(id: number): Promise<StockCount> {
  const response = await apiClient.get<StockCount>(`/stock/counts/${id}`);
  return response.data;
}

export function useStockCount(id: number | null, enabled = true) {
  return useQuery({
    queryKey: stockCountsKeys.detail(id ?? 0),
    queryFn: () => getStockCount(id as number),
    enabled: enabled && id !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export function useCreateStockCount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: StockCountInput) => {
      const response = await apiClient.post<StockCount>(
        '/stock/counts',
        input,
      );
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: stockCountsKeys.all });
    },
  });
}

export function useUpdateStockCount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: StockCountUpdate }) => {
      const response = await apiClient.put<StockCount>(
        `/stock/counts/${id}`,
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: stockCountsKeys.all });
    },
  });
}

export function useConfirmStockCount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await apiClient.post<StockCountConfirmResult>(
        `/stock/counts/${id}/confirm`,
      );
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: stockCountsKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['stock-adjustments'] });
      void queryClient.invalidateQueries({ queryKey: ['items'] });
    },
  });
}
