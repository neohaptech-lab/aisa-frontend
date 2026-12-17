import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { apiClient } from './client';
import type {
  DateTimeString,
  PaginatedResponse,
  QuantityString,
  Ref,
  UserRef,
  WarningOut,
} from './types';

export interface ItemSetLine {
  item_id: number;
  item: Ref;
  quantity: QuantityString;
}

export interface ItemSetLineInput {
  item_id: number;
  quantity: QuantityString;
}

export interface ItemSet {
  id: number;
  code: string;
  name: string;
  is_active: boolean;
  lines: ItemSetLine[];
  warnings?: WarningOut[];
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
}

export interface ItemSetInput {
  code: string;
  name: string;
  lines: ItemSetLineInput[];
}

export interface ItemSetUpdate extends ItemSetInput {
  version: number;
}

export interface ItemSetListParams {
  page?: number;
  page_size?: number;
  search?: string;
  sort?: string;
}

export type ItemSetPage = PaginatedResponse<ItemSet>;

export const itemSetsKeys = {
  all: ['item-sets'] as const,
  list: (params: ItemSetListParams) =>
    [...itemSetsKeys.all, 'list', params] as const,
  detail: (setId: number) =>
    [...itemSetsKeys.all, 'detail', setId] as const,
};

export async function getItemSets(
  params: ItemSetListParams = {},
): Promise<ItemSetPage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<ItemSetPage>('/item-sets', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
      ...(params.sort ? { sort: params.sort } : {}),
    },
  });
  return response.data;
}

export function useItemSets(params: ItemSetListParams = {}) {
  return useQuery({
    queryKey: itemSetsKeys.list(params),
    queryFn: () => getItemSets(params),
    placeholderData: keepPreviousData,
  });
}

export async function getItemSet(setId: number): Promise<ItemSet> {
  const response = await apiClient.get<ItemSet>(`/item-sets/${setId}`);
  return response.data;
}

export function useItemSet(setId: number | null, enabled = true) {
  return useQuery({
    queryKey: itemSetsKeys.detail(setId ?? 0),
    queryFn: () => getItemSet(setId as number),
    enabled: enabled && setId !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export async function createItemSet(input: ItemSetInput): Promise<ItemSet> {
  const response = await apiClient.post<ItemSet>('/item-sets', input);
  return response.data;
}

export function useCreateItemSet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createItemSet,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: itemSetsKeys.all });
    },
  });
}

export async function updateItemSet({
  id,
  data,
}: {
  id: number;
  data: ItemSetUpdate;
}): Promise<ItemSet> {
  const response = await apiClient.put<ItemSet>(`/item-sets/${id}`, data);
  return response.data;
}

export function useUpdateItemSet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateItemSet,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: itemSetsKeys.all });
    },
  });
}

export async function activateItemSet(setId: number): Promise<ItemSet> {
  const response = await apiClient.post<ItemSet>(
    `/item-sets/${setId}/activate`,
  );
  return response.data;
}

export function useActivateItemSet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: activateItemSet,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: itemSetsKeys.all });
    },
  });
}

export async function deactivateItemSet(setId: number): Promise<ItemSet> {
  const response = await apiClient.post<ItemSet>(
    `/item-sets/${setId}/deactivate`,
  );
  return response.data;
}

export function useDeactivateItemSet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deactivateItemSet,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: itemSetsKeys.all });
    },
  });
}
