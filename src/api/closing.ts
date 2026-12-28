import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { apiClient } from './client';
import { fiscalYearsKeys } from './fiscalYears';
import type {
  DateString,
  DateTimeString,
  MoneyString,
  QuantityString,
  UserRef,
} from './types';

export type ClosingPeriodStatus = 'open' | 'closed';

export interface ClosingPartnerShare {
  partner_id: number;
  amount: MoneyString;
}

export interface ClosingPeriodSummary {
  closing_stock_value: MoneyString;
  gross_profit: MoneyString;
  net_profit: MoneyString;
  partner_shares: ClosingPartnerShare[];
}

export interface ClosingPeriod {
  period_id: number;
  name: string;
  start_date: DateString;
  end_date: DateString;
  status: ClosingPeriodStatus;
  closed_at?: DateTimeString | null;
  closed_by?: UserRef | null;
  summary?: ClosingPeriodSummary | null;
}

export interface ClosingCheckItem {
  code: string;
  ok: boolean;
  message: string;
  items?: unknown[];
}

export interface PeriodChecklist {
  period_id: number;
  can_close: boolean;
  checks: ClosingCheckItem[];
}

export interface ReopenPeriodInput {
  periodId: number;
  reason: string;
}

export interface AnnualClosingPartnerDistribution {
  partner_id: number;
  name: string;
  share_percent: QuantityString;
  amount: MoneyString;
  drawings_closed: MoneyString;
}

export interface AnnualClosingDonation {
  rule_percent: QuantityString;
  amount: MoneyString;
}

export interface AnnualClosingReports {
  trading_pl?: string;
  balance_sheet?: string;
}

export interface AnnualClosingPreview {
  fiscal_year_id: number;
  can_close: boolean;
  blocking_reason?: string | null;
  net_profit: MoneyString;
  donation?: AnnualClosingDonation | null;
  distributable_profit: MoneyString;
  partner_distribution: AnnualClosingPartnerDistribution[];
  reports?: AnnualClosingReports | null;
}

export interface CloseFiscalYearInput {
  fiscalYearId: number;
  confirm: boolean;
  donation_amount?: MoneyString;
}

export const closingKeys = {
  all: ['closing'] as const,
  periods: (fiscalYearId?: number | null) =>
    [...closingKeys.all, 'periods', fiscalYearId ?? null] as const,
  checklist: (periodId: number) =>
    [...closingKeys.all, 'checklist', periodId] as const,
  yearPreview: (fiscalYearId: number) =>
    [...closingKeys.all, 'year-preview', fiscalYearId] as const,
};

export async function getClosingPeriods(
  fiscalYearId?: number | null,
): Promise<ClosingPeriod[]> {
  const response = await apiClient.get<ClosingPeriod[]>('/closing/periods', {
    params:
      fiscalYearId !== undefined && fiscalYearId !== null
        ? { fiscal_year_id: fiscalYearId }
        : undefined,
  });
  return response.data;
}

export function useClosingPeriods(fiscalYearId?: number | null, enabled = true) {
  return useQuery({
    queryKey: closingKeys.periods(fiscalYearId),
    queryFn: () => getClosingPeriods(fiscalYearId),
    enabled,
  });
}

export async function getPeriodChecklist(
  periodId: number,
): Promise<PeriodChecklist> {
  const response = await apiClient.get<PeriodChecklist>(
    `/closing/periods/${periodId}/checklist`,
  );
  return response.data;
}

export function usePeriodChecklist(periodId: number | null, enabled = true) {
  return useQuery({
    queryKey: closingKeys.checklist(periodId ?? 0),
    queryFn: () => getPeriodChecklist(periodId as number),
    enabled: enabled && periodId !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export async function closePeriod(periodId: number): Promise<ClosingPeriod> {
  const response = await apiClient.post<ClosingPeriod>(
    `/closing/periods/${periodId}/close`,
  );
  return response.data;
}

export function useClosePeriod() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: closePeriod,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: closingKeys.all });
      void queryClient.invalidateQueries({ queryKey: fiscalYearsKeys.all });
    },
  });
}

export async function reopenPeriod({
  periodId,
  reason,
}: ReopenPeriodInput): Promise<ClosingPeriod> {
  const response = await apiClient.post<ClosingPeriod>(
    `/closing/periods/${periodId}/reopen`,
    { reason },
  );
  return response.data;
}

export function useReopenPeriod() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: reopenPeriod,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: closingKeys.all });
      void queryClient.invalidateQueries({ queryKey: fiscalYearsKeys.all });
    },
  });
}

export async function getAnnualClosingPreview(
  fiscalYearId: number,
): Promise<AnnualClosingPreview> {
  const response = await apiClient.get<AnnualClosingPreview>(
    `/closing/years/${fiscalYearId}/preview`,
  );
  return response.data;
}

export function useAnnualClosingPreview(
  fiscalYearId: number | null,
  enabled = true,
) {
  return useQuery({
    queryKey: closingKeys.yearPreview(fiscalYearId ?? 0),
    queryFn: () => getAnnualClosingPreview(fiscalYearId as number),
    enabled: enabled && fiscalYearId !== null,
    staleTime: 0,
  });
}

export async function closeFiscalYear({
  fiscalYearId,
  confirm,
  donation_amount,
}: CloseFiscalYearInput): Promise<Record<string, unknown>> {
  const response = await apiClient.post<Record<string, unknown>>(
    `/closing/years/${fiscalYearId}/close`,
    {
      confirm,
      ...(donation_amount !== undefined ? { donation_amount } : {}),
    },
  );
  return response.data;
}

export function useCloseFiscalYear() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: closeFiscalYear,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: closingKeys.all });
      void queryClient.invalidateQueries({ queryKey: fiscalYearsKeys.all });
    },
  });
}
