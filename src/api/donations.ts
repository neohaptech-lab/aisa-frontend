import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { cashKeys } from './cash';
import { apiClient } from './client';
import type {
  DateString,
  DateTimeString,
  ListParams,
  MoneyString,
  PaginatedResponse,
  QuantityString,
  UserRef,
  WarningOut,
} from './types';

export type DonationStatus = 'posted' | 'cancelled';

export interface Donation {
  id: number;
  number: string;
  date: DateString;
  amount: MoneyString;
  recipient: string | null;
  cash_account_id: number;
  cash_account?: {
    id: number;
    name: string;
  } | null;
  remarks?: string | null;
  source: string;
  status: DonationStatus;
  cancel_reason?: string | null;
  warnings?: WarningOut[];
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
}

export interface DonationInput {
  date: DateString;
  amount: MoneyString;
  recipient?: string | null;
  cash_account_id: number;
  remarks?: string | null;
}

export type DonationPage = PaginatedResponse<Donation>;

export type DonationRuleFrequency = 'monthly' | 'annual';

export interface DonationRule {
  enabled: boolean;
  percent_of_net_profit: QuantityString;
  frequency: DonationRuleFrequency;
}

export interface SystemOptions {
  negative_stock_allowed: boolean;
  below_cost_sale: 'block' | 'warn' | 'allow';
  credit_limit_mode: 'block' | 'warn' | 'allow';
  session_timeout_minutes: number;
  journal_approval_required: boolean;
  donation_rule: DonationRule;
  version: number;
}

export const donationsKeys = {
  all: ['donations'] as const,
  list: (params: ListParams) =>
    [...donationsKeys.all, 'list', params] as const,
  detail: (id: number) => [...donationsKeys.all, 'detail', id] as const,
};

export const settingsOptionsKeys = {
  all: ['settings', 'options'] as const,
};

export async function getDonations(
  params: ListParams = {},
): Promise<DonationPage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<DonationPage>('/donations', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
      ...(params.sort ? { sort: params.sort } : {}),
    },
  });
  return response.data;
}

export function useDonations(params: ListParams = {}) {
  return useQuery({
    queryKey: donationsKeys.list(params),
    queryFn: () => getDonations(params),
    placeholderData: keepPreviousData,
  });
}

export async function getDonation(id: number): Promise<Donation> {
  const response = await apiClient.get<Donation>(`/donations/${id}`);
  return response.data;
}

export function useDonation(id: number | null, enabled = true) {
  return useQuery({
    queryKey: donationsKeys.detail(id ?? 0),
    queryFn: () => getDonation(id as number),
    enabled: enabled && id !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export async function createDonation(input: DonationInput): Promise<Donation> {
  const response = await apiClient.post<Donation>('/donations', input);
  return response.data;
}

export function useCreateDonation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createDonation,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: donationsKeys.all });
      void queryClient.invalidateQueries({ queryKey: cashKeys.all });
    },
  });
}

export async function cancelDonation({
  id,
  reason,
}: {
  id: number;
  reason: string;
}): Promise<Donation> {
  const response = await apiClient.post<Donation>(`/donations/${id}/cancel`, {
    reason,
  });
  return response.data;
}

export function useCancelDonation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelDonation,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: donationsKeys.all });
      void queryClient.invalidateQueries({ queryKey: cashKeys.all });
    },
  });
}

export async function getSystemOptions(): Promise<SystemOptions> {
  const response = await apiClient.get<SystemOptions>('/settings/options');
  return response.data;
}

export function useSystemOptions() {
  return useQuery({
    queryKey: settingsOptionsKeys.all,
    queryFn: getSystemOptions,
  });
}

export async function updateSystemOptions(
  options: SystemOptions,
): Promise<SystemOptions> {
  const response = await apiClient.put<SystemOptions>(
    '/settings/options',
    options,
  );
  return response.data;
}

export function useUpdateSystemOptions() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateSystemOptions,
    onSuccess: (saved) => {
      queryClient.setQueryData(settingsOptionsKeys.all, saved);
      void queryClient.invalidateQueries({ queryKey: settingsOptionsKeys.all });
    },
  });
}
