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
  UserRef,
  WarningOut,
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
  warnings?: WarningOut[];
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
}

export interface ItemInput {
  code: string | null;
  name: string;
  category_id: number;
  unit_id: number;
  brand: string | null;
  model: string | null;
  purchase_price: MoneyString;
  sale_price: MoneyString;
  min_stock: QuantityString;
}

export interface ItemUpdate extends ItemInput {
  version: number;
}

export interface ItemListParams {
  page?: number;
  page_size?: number;
  search?: string;
  sort?: string;
}

export type ItemPage = PaginatedResponse<Item>;

export const itemsKeys = {
  all: ['items'] as const,
  list: (params: ItemListParams) => ['items', params] as const,
  detail: (itemId: number) => ['items', 'detail', itemId] as const,
};

export async function getItems(
  params: ItemListParams = {},
): Promise<ItemPage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<ItemPage>('/items', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
      ...(params.sort ? { sort: params.sort } : {}),
    },
  });
  return response.data;
}

export function useItems(params: ItemListParams = {}) {
  return useQuery({
    queryKey: itemsKeys.list(params),
    queryFn: () => getItems(params),
    placeholderData: keepPreviousData,
  });
}

export async function getItem(itemId: number): Promise<Item> {
  const response = await apiClient.get<Item>(`/items/${itemId}`);
  return response.data;
}

export function useItem(itemId: number | null, enabled = true) {
  return useQuery({
    queryKey: itemsKeys.detail(itemId ?? 0),
    queryFn: () => getItem(itemId as number),
    enabled: enabled && itemId !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export async function createItem(input: ItemInput): Promise<Item> {
  const response = await apiClient.post<Item>('/items', input);
  return response.data;
}

export function useCreateItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createItem,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: itemsKeys.all });
    },
  });
}

export async function updateItem({
  id,
  data,
}: {
  id: number;
  data: ItemUpdate;
}): Promise<Item> {
  const response = await apiClient.put<Item>(`/items/${id}`, data);
  return response.data;
}

export function useUpdateItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateItem,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: itemsKeys.all });
    },
  });
}

export async function activateItem(itemId: number): Promise<Item> {
  const response = await apiClient.post<Item>(`/items/${itemId}/activate`);
  return response.data;
}

export function useActivateItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: activateItem,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: itemsKeys.all });
    },
  });
}

export async function deactivateItem(itemId: number): Promise<Item> {
  const response = await apiClient.post<Item>(`/items/${itemId}/deactivate`);
  return response.data;
}

export function useDeactivateItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deactivateItem,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: itemsKeys.all });
    },
  });
}

export interface ItemPriceHistoryRow {
  date: DateString;
  old_sale_price: MoneyString;
  new_sale_price: MoneyString;
  changed_by: UserRef | null;
}

export async function getItemPriceHistory(
  itemId: number,
): Promise<ItemPriceHistoryRow[]> {
  const response = await apiClient.get<ItemPriceHistoryRow[]>(
    `/items/${itemId}/price-history`,
  );
  return response.data;
}

export function useItemPriceHistory(itemId: number | null) {
  return useQuery({
    queryKey: [...itemsKeys.all, 'price-history', itemId] as const,
    queryFn: () => getItemPriceHistory(itemId as number),
    enabled: itemId !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export interface ItemImportRowError {
  row: number;
  field: string;
  message: string;
}

export interface ItemImportResponse {
  total_rows: number;
  imported: number;
  errors: ItemImportRowError[];
}

export async function importItems(file: File): Promise<ItemImportResponse> {
  const formData = new FormData();
  formData.append('file', file);
  const response = await apiClient.post<ItemImportResponse>(
    '/items/import',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    },
  );
  return response.data;
}

export function useImportItems() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: importItems,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: itemsKeys.all });
    },
  });
}

export async function downloadItemImportTemplate(): Promise<void> {
  const response = await apiClient.get<Blob>('/items/import-template', {
    responseType: 'blob',
  });
  const objectUrl = window.URL.createObjectURL(response.data);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = 'items-import-template.xlsx';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(objectUrl);
}
