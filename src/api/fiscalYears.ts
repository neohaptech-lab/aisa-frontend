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
  PaginatedResponse,
  UserRef,
  WarningOut,
} from './types';

export type FiscalYearStatus = 'open' | 'closing' | 'closed';
export type FiscalPeriodStatus = 'open' | 'closed';

export interface FiscalPeriod {
  id: number;
  name: string;
  start_date: DateString;
  end_date: DateString;
  status: FiscalPeriodStatus;
}

export interface FiscalYear {
  id: number;
  name: string;
  start_date: DateString;
  end_date: DateString;
  status: FiscalYearStatus;
  periods: FiscalPeriod[];
  warnings?: WarningOut[];
  version: number;
  created_at: DateTimeString;
  created_by?: UserRef | null;
  updated_at?: DateTimeString | null;
}

export interface FiscalYearCreateInput {
  name: string;
  start_date: DateString;
  end_date: DateString;
}

export interface FiscalYearListParams {
  page?: number;
  page_size?: number;
  search?: string;
  status?: FiscalYearStatus;
}

export type FiscalYearPage = PaginatedResponse<FiscalYear>;

export const fiscalYearsKeys = {
  all: ['fiscal-years'] as const,
  list: (params: FiscalYearListParams) =>
    [...fiscalYearsKeys.all, 'list', params] as const,
  detail: (id: number) => [...fiscalYearsKeys.all, 'detail', id] as const,
};

export async function getFiscalYears(
  params: FiscalYearListParams = {},
): Promise<FiscalYearPage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<FiscalYearPage>('/fiscal-years', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
      ...(params.status ? { status: params.status } : {}),
    },
  });
  return response.data;
}

export function useFiscalYears(params: FiscalYearListParams = {}) {
  return useQuery({
    queryKey: fiscalYearsKeys.list(params),
    queryFn: () => getFiscalYears(params),
    placeholderData: keepPreviousData,
  });
}

export async function getFiscalYear(id: number): Promise<FiscalYear> {
  const response = await apiClient.get<FiscalYear>(`/fiscal-years/${id}`);
  return response.data;
}

export function useFiscalYear(id: number | null, enabled = true) {
  return useQuery({
    queryKey: fiscalYearsKeys.detail(id ?? 0),
    queryFn: () => getFiscalYear(id as number),
    enabled: enabled && id !== null,
  });
}

export async function createFiscalYear(
  input: FiscalYearCreateInput,
): Promise<FiscalYear> {
  const response = await apiClient.post<FiscalYear>('/fiscal-years', input);
  return response.data;
}

export function useCreateFiscalYear() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createFiscalYear,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: fiscalYearsKeys.all });
    },
  });
}
