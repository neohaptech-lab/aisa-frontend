import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from './client';
import type { DateString, MoneyString, QuantityString, Ref } from './types';

export interface OpeningStockLine {
  item_id: number;
  item: Ref;
  quantity: QuantityString;
  unit_cost: MoneyString;
  value: MoneyString;
}

export interface OpeningStock {
  as_on: DateString;
  lines: OpeningStockLine[];
  total_value: MoneyString;
  status: 'draft' | 'posted';
  version: number;
}

export interface OpeningStockInput {
  as_on: DateString;
  lines: { item_id: number; quantity: QuantityString; unit_cost: MoneyString }[];
  version: number;
}

export const openingStockKeys = {
  all: ['opening-stock'] as const,
};

export function useOpeningStock() {
  return useQuery({
    queryKey: openingStockKeys.all,
    queryFn: async () => {
      const response = await apiClient.get<OpeningStock>('/opening-stock');
      return response.data;
    },
  });
}

export function useSaveOpeningStock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: OpeningStockInput) => {
      const response = await apiClient.put<OpeningStock>('/opening-stock', input);
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: openingStockKeys.all });
    },
  });
}

export function usePostOpeningStock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const response = await apiClient.post<OpeningStock>('/opening-stock/post');
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: openingStockKeys.all });
    },
  });
}
