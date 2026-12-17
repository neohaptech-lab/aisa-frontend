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
  UserRef,
  WarningOut,
} from './types';

export interface Category {
  id: number;
  name: string;
  prefix: string;
  parent_id?: number | null;
  parent?: {
    id: number;
    name: string;
  } | null;
  is_active: boolean;
  warnings?: WarningOut[];
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
}

export interface CategoryInput {
  name: string;
  prefix: string;
  parent_id?: number | null;
}

export interface CategoryUpdate extends CategoryInput {
  version: number;
}

export interface CategoryListParams {
  page?: number;
  page_size?: number;
  search?: string;
  sort?: string;
}

export type CategoryPage = PaginatedResponse<Category>;

export const categoriesKeys = {
  all: ['categories'] as const,
  list: (params: CategoryListParams) =>
    [...categoriesKeys.all, 'list', params] as const,
  detail: (categoryId: number) =>
    [...categoriesKeys.all, 'detail', categoryId] as const,
};

export async function getCategories(
  params: CategoryListParams = {},
): Promise<CategoryPage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<CategoryPage>('/categories', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
      ...(params.sort ? { sort: params.sort } : {}),
    },
  });
  return response.data;
}

export function useCategories(params: CategoryListParams = {}) {
  return useQuery({
    queryKey: categoriesKeys.list(params),
    queryFn: () => getCategories(params),
    placeholderData: keepPreviousData,
  });
}

export async function getCategory(categoryId: number): Promise<Category> {
  const response = await apiClient.get<Category>(`/categories/${categoryId}`);
  return response.data;
}

export function useCategory(categoryId: number | null, enabled = true) {
  return useQuery({
    queryKey: categoriesKeys.detail(categoryId ?? 0),
    queryFn: () => getCategory(categoryId as number),
    enabled: enabled && categoryId !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export async function createCategory(input: CategoryInput): Promise<Category> {
  const response = await apiClient.post<Category>('/categories', input);
  return response.data;
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: categoriesKeys.all });
    },
  });
}

export async function updateCategory({
  id,
  data,
}: {
  id: number;
  data: CategoryUpdate;
}): Promise<Category> {
  const response = await apiClient.put<Category>(`/categories/${id}`, data);
  return response.data;
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateCategory,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: categoriesKeys.all });
    },
  });
}

export async function activateCategory(categoryId: number): Promise<Category> {
  const response = await apiClient.post<Category>(
    `/categories/${categoryId}/activate`,
  );
  return response.data;
}

export function useActivateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: activateCategory,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: categoriesKeys.all });
    },
  });
}

export async function deactivateCategory(
  categoryId: number,
): Promise<Category> {
  const response = await apiClient.post<Category>(
    `/categories/${categoryId}/deactivate`,
  );
  return response.data;
}

export function useDeactivateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deactivateCategory,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: categoriesKeys.all });
    },
  });
}
