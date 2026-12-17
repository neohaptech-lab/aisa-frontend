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
  PaginatedResponse,
  QuantityString,
  Ref,
  UserRef,
} from './types';

export interface Partner {
  id: number;
  name: string;
  cnic: string | null;
  phone: string | null;
  address: string | null;
  share_percent: QuantityString;
  capital_account: Ref;
  drawings_account: Ref;
  is_active: boolean;
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
  updated_at?: DateTimeString | null;
}

export interface PartnerInput {
  name: string;
  cnic: string | null;
  phone: string | null;
  address: string | null;
  share_percent: QuantityString;
}

export interface PartnerUpdate extends PartnerInput {
  version: number;
}

export interface PartnerListParams extends ListParams {
  is_active?: boolean;
}

export interface RatioShare {
  partner_id: number;
  share_percent: QuantityString;
}

export interface RatioHistoryEntry {
  effective_date: DateString;
  shares: RatioShare[];
}

export interface RatioChangeInput {
  effective_date: DateString;
  shares: RatioShare[];
}

export type PartnerPage = PaginatedResponse<Partner>;

export const partnersKeys = {
  all: ['partners'] as const,
  list: (params: PartnerListParams) =>
    [...partnersKeys.all, 'list', params] as const,
  detail: (id: number) => [...partnersKeys.all, 'detail', id] as const,
  options: () => [...partnersKeys.all, 'options'] as const,
  ratioHistory: () => [...partnersKeys.all, 'ratio-history'] as const,
};

export function usePartners(params: PartnerListParams = {}) {
  const cleanedSearch = params.search?.trim();
  return useQuery({
    queryKey: partnersKeys.list(params),
    queryFn: async () =>
      (
        await apiClient.get<PartnerPage>('/partners', {
          params: {
            page: params.page ?? 1,
            page_size: params.page_size ?? 25,
            ...(cleanedSearch ? { search: cleanedSearch } : {}),
            ...(params.is_active !== undefined
              ? { is_active: params.is_active }
              : {}),
          },
        })
      ).data,
    placeholderData: keepPreviousData,
  });
}

/** All partners (active and inactive), e.g. to look up names. */
export function useAllPartners() {
  return useQuery({
    queryKey: [...partnersKeys.options(), 'all'],
    queryFn: async () =>
      (
        await apiClient.get<PartnerPage>('/partners', {
          params: { page: 1, page_size: 100 },
        })
      ).data.items,
  });
}

export function usePartner(id: number | null, enabled = true) {
  return useQuery({
    queryKey: partnersKeys.detail(id ?? 0),
    queryFn: async () => (await apiClient.get<Partner>(`/partners/${id}`)).data,
    enabled: enabled && id !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

function useInvalidatingMutation<TVariables>(
  fn: (variables: TVariables) => Promise<Partner>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: partnersKeys.all });
    },
  });
}

export function useCreatePartner() {
  return useInvalidatingMutation(
    async (input: PartnerInput) =>
      (await apiClient.post<Partner>('/partners', input)).data,
  );
}

export function useUpdatePartner() {
  return useInvalidatingMutation(
    async ({ id, data }: { id: number; data: PartnerUpdate }) =>
      (await apiClient.put<Partner>(`/partners/${id}`, data)).data,
  );
}

export function useActivatePartner() {
  return useInvalidatingMutation(
    async (id: number) =>
      (await apiClient.post<Partner>(`/partners/${id}/activate`)).data,
  );
}

export function useDeactivatePartner() {
  return useInvalidatingMutation(
    async (id: number) =>
      (await apiClient.post<Partner>(`/partners/${id}/deactivate`)).data,
  );
}

export function useRatioHistory() {
  return useQuery({
    queryKey: partnersKeys.ratioHistory(),
    queryFn: async () =>
      (await apiClient.get<RatioHistoryEntry[]>('/partners/ratio-history'))
        .data,
  });
}

export function useChangeRatios() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: RatioChangeInput) =>
      (await apiClient.post<RatioHistoryEntry>('/partners/ratios', input)).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: partnersKeys.all });
    },
  });
}
