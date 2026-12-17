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
  UserRef,
  WarningOut,
} from './types';

export type CommissionBasis =
  | 'percent_of_net_sale'
  | 'percent_of_gross_profit'
  | 'fixed_per_item';

export const COMMISSION_BASIS_LABELS: Record<CommissionBasis, string> = {
  percent_of_net_sale: 'Percentage of net sale',
  percent_of_gross_profit: 'Percentage of gross profit',
  fixed_per_item: 'Fixed per item',
};

export interface Salesperson {
  id: number;
  name: string;
  phone: string | null;
  party_id?: number | null;
  commission_basis: CommissionBasis;
  commission_value: MoneyString;
  is_active: boolean;
  warnings?: WarningOut[];
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
  updated_at?: DateTimeString | null;
}

export interface SalespersonInput {
  name: string;
  phone?: string | null;
  party_id?: number | null;
  commission_basis: CommissionBasis;
  commission_value: MoneyString;
}

export interface SalespersonUpdate extends SalespersonInput {
  version: number;
}

export type SalespersonPage = PaginatedResponse<Salesperson>;

export interface CommissionStatementParams {
  salesperson_id: number;
  from?: DateString;
  to?: DateString;
}

export interface CommissionStatementRow {
  date: DateString;
  number: string;
  source: string;
  sale_amount?: MoneyString | null;
  commission_earned: MoneyString;
  commission_reversed: MoneyString;
  commission_paid: MoneyString;
  balance: MoneyString;
}

export interface CommissionStatement {
  salesperson: {
    id: number;
    name: string;
  };
  from: DateString | null;
  to: DateString | null;
  opening_balance: MoneyString;
  rows: CommissionStatementRow[];
  total_sales?: MoneyString;
  total_returns?: MoneyString;
  total_earned: MoneyString;
  total_reversed: MoneyString;
  total_paid: MoneyString;
  closing_balance: MoneyString;
}

export const salespersonsKeys = {
  all: ['salespersons'] as const,
  list: (params: ListParams) =>
    [...salespersonsKeys.all, 'list', params] as const,
  options: () => [...salespersonsKeys.all, 'options'] as const,
  detail: (id: number) => [...salespersonsKeys.all, 'detail', id] as const,
};

export const commissionsKeys = {
  all: ['commissions'] as const,
  statement: (params: CommissionStatementParams) =>
    [...commissionsKeys.all, 'statement', params] as const,
};

export async function getSalespersons(
  params: ListParams = {},
): Promise<SalespersonPage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<SalespersonPage>('/salespersons', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
      ...(params.sort ? { sort: params.sort } : {}),
    },
  });
  return response.data;
}

export function useSalespersons(params: ListParams = {}) {
  return useQuery({
    queryKey: salespersonsKeys.list(params),
    queryFn: () => getSalespersons(params),
    placeholderData: keepPreviousData,
  });
}

export function useAllSalespersons() {
  return useQuery({
    queryKey: salespersonsKeys.options(),
    queryFn: async () => (await getSalespersons({ page_size: 100 })).items,
  });
}

export async function getSalesperson(id: number): Promise<Salesperson> {
  const response = await apiClient.get<Salesperson>(`/salespersons/${id}`);
  return response.data;
}

export function useSalesperson(id: number | null, enabled = true) {
  return useQuery({
    queryKey: salespersonsKeys.detail(id ?? 0),
    queryFn: () => getSalesperson(id as number),
    enabled: enabled && id !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export async function createSalesperson(
  input: SalespersonInput,
): Promise<Salesperson> {
  const response = await apiClient.post<Salesperson>('/salespersons', input);
  return response.data;
}

export function useCreateSalesperson() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSalesperson,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: salespersonsKeys.all });
    },
  });
}

export async function updateSalesperson({
  id,
  data,
}: {
  id: number;
  data: SalespersonUpdate;
}): Promise<Salesperson> {
  const response = await apiClient.put<Salesperson>(
    `/salespersons/${id}`,
    data,
  );
  return response.data;
}

export function useUpdateSalesperson() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateSalesperson,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: salespersonsKeys.all });
    },
  });
}

export async function activateSalesperson(id: number): Promise<Salesperson> {
  const response = await apiClient.post<Salesperson>(
    `/salespersons/${id}/activate`,
  );
  return response.data;
}

export function useActivateSalesperson() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: activateSalesperson,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: salespersonsKeys.all });
    },
  });
}

export async function deactivateSalesperson(id: number): Promise<Salesperson> {
  const response = await apiClient.post<Salesperson>(
    `/salespersons/${id}/deactivate`,
  );
  return response.data;
}

export function useDeactivateSalesperson() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deactivateSalesperson,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: salespersonsKeys.all });
    },
  });
}

export async function getCommissionStatement(
  params: CommissionStatementParams,
): Promise<CommissionStatement> {
  const response = await apiClient.get<CommissionStatement>(
    '/commissions/statement',
    {
      params: {
        salesperson_id: params.salesperson_id,
        ...(params.from ? { from: params.from } : {}),
        ...(params.to ? { to: params.to } : {}),
      },
    },
  );
  return response.data;
}

export function useCommissionStatement(
  params: CommissionStatementParams | null,
) {
  return useQuery({
    queryKey: commissionsKeys.statement(
      params ?? { salesperson_id: 0 },
    ),
    queryFn: () => getCommissionStatement(params as CommissionStatementParams),
    enabled: params !== null && params.salesperson_id > 0,
  });
}
