import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiClient } from './client';
import type {
  DateTimeString,
  MoneyString,
  PaginatedResponse,
  QuantityString,
  UserRef,
} from './types';

export interface CategoryRef {
  id: number;
  name: string;
}

export interface UnitRef {
  id: number;
  short_name: string;
}

export interface Item {
  id: number;
  code: string;
  legacy_code?: string | null;
  name: string;
  category_id: number;
  category: CategoryRef;
  unit_id: number;
  unit: UnitRef;
  brand: string | null;
  model: string | null;
  purchase_price: MoneyString;
  sale_price: MoneyString;
  min_stock: QuantityString;
  stock_quantity: QuantityString;
  average_cost: MoneyString;
  stock_value: MoneyString;
  is_low_stock: boolean;
  is_active: boolean;
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
}

export interface ItemListParams {
  page?: number;
  page_size?: number;
  search?: string;
}

export type ItemPage = PaginatedResponse<Item>;

export async function getItems(
  params: ItemListParams = {},
): Promise<ItemPage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<ItemPage>('/items', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
    },
  });
  return response.data;
}

export function useItems(params: ItemListParams = {}) {
  return useQuery({
    queryKey: ['items', params] as const,
    queryFn: () => getItems(params),
    placeholderData: keepPreviousData,
  });
}
