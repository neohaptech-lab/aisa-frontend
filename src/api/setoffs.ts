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
  Ref,
  UserRef,
} from './types';

export type SetOffStatus = 'posted' | 'cancelled';

export interface SetOff {
  id: number;
  number: string;
  date: DateString;
  party_id: number;
  party: Ref;
  receivable_before: MoneyString;
  payable_before: MoneyString;
  amount: MoneyString;
  remarks?: string | null;
  status: SetOffStatus;
  cancel_reason?: string | null;
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
}

export interface SetOffInput {
  date: DateString;
  party_id: number;
  amount: MoneyString;
  remarks?: string | null;
}

export type SetOffPage = PaginatedResponse<SetOff>;

export const setOffsKeys = {
  all: ['set-offs'] as const,
  list: (params: ListParams) => [...setOffsKeys.all, 'list', params] as const,
  detail: (id: number) => [...setOffsKeys.all, 'detail', id] as const,
};

export async function getSetOffs(
  params: ListParams = {},
): Promise<SetOffPage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<SetOffPage>('/set-offs', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
      ...(params.sort ? { sort: params.sort } : {}),
    },
  });
  return response.data;
}

export function useSetOffs(params: ListParams = {}) {
  return useQuery({
    queryKey: setOffsKeys.list(params),
    queryFn: () => getSetOffs(params),
    placeholderData: keepPreviousData,
  });
}

export async function getSetOff(id: number): Promise<SetOff> {
  const response = await apiClient.get<SetOff>(`/set-offs/${id}`);
  return response.data;
}

export function useSetOff(id: number | null, enabled = true) {
  return useQuery({
    queryKey: setOffsKeys.detail(id ?? 0),
    queryFn: () => getSetOff(id as number),
    enabled: enabled && id !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export async function createSetOff(input: SetOffInput): Promise<SetOff> {
  const response = await apiClient.post<SetOff>('/set-offs', input);
  return response.data;
}

export function useCreateSetOff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSetOff,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: setOffsKeys.all });
    },
  });
}

export async function cancelSetOff({
  id,
  reason,
}: {
  id: number;
  reason: string;
}): Promise<SetOff> {
  const response = await apiClient.post<SetOff>(`/set-offs/${id}/cancel`, {
    reason,
  });
  return response.data;
}

export function useCancelSetOff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelSetOff,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: setOffsKeys.all });
    },
  });
}
