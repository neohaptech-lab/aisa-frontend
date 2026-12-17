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

export interface Unit {
  id: number;
  name: string;
  short_name: string;
  is_active: boolean;
  warnings?: WarningOut[];
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
}

export interface UnitInput {
  name: string;
  short_name: string;
}

export interface UnitUpdate extends UnitInput {
  version: number;
}

export interface UnitListParams {
  page?: number;
  page_size?: number;
  search?: string;
  sort?: string;
}

export type UnitPage = PaginatedResponse<Unit>;

export const unitsKeys = {
  all: ['units'] as const,
  list: (params: UnitListParams) =>
    [...unitsKeys.all, 'list', params] as const,
  detail: (unitId: number) => [...unitsKeys.all, 'detail', unitId] as const,
};

export async function getUnits(params: UnitListParams = {}): Promise<UnitPage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<UnitPage>('/units', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
      ...(params.sort ? { sort: params.sort } : {}),
    },
  });
  return response.data;
}

export function useUnits(params: UnitListParams = {}) {
  return useQuery({
    queryKey: unitsKeys.list(params),
    queryFn: () => getUnits(params),
    placeholderData: keepPreviousData,
  });
}

export async function getUnit(unitId: number): Promise<Unit> {
  const response = await apiClient.get<Unit>(`/units/${unitId}`);
  return response.data;
}

export function useUnit(unitId: number | null, enabled = true) {
  return useQuery({
    queryKey: unitsKeys.detail(unitId ?? 0),
    queryFn: () => getUnit(unitId as number),
    enabled: enabled && unitId !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export async function createUnit(input: UnitInput): Promise<Unit> {
  const response = await apiClient.post<Unit>('/units', input);
  return response.data;
}

export function useCreateUnit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createUnit,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: unitsKeys.all });
    },
  });
}

export async function updateUnit({
  id,
  data,
}: {
  id: number;
  data: UnitUpdate;
}): Promise<Unit> {
  const response = await apiClient.put<Unit>(`/units/${id}`, data);
  return response.data;
}

export function useUpdateUnit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateUnit,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: unitsKeys.all });
    },
  });
}

export async function activateUnit(unitId: number): Promise<Unit> {
  const response = await apiClient.post<Unit>(`/units/${unitId}/activate`);
  return response.data;
}

export function useActivateUnit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: activateUnit,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: unitsKeys.all });
    },
  });
}

export async function deactivateUnit(unitId: number): Promise<Unit> {
  const response = await apiClient.post<Unit>(`/units/${unitId}/deactivate`);
  return response.data;
}

export function useDeactivateUnit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deactivateUnit,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: unitsKeys.all });
    },
  });
}
