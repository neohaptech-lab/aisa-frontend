import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { apiClient } from './client';
import { parseApiError } from './errors';
import type { CleanApiError, DateString, MoneyString, Ref } from './types';

export type ReportName =
  | 'debtors'
  | 'creditors'
  | 'loans-given'
  | 'loans-taken'
  | 'customer-advances'
  | 'party-ledger'
  | 'account-ledger'
  | 'cash-book'
  | 'day-book'
  | 'trial-balance'
  | 'trading-profit-loss'
  | 'balance-sheet'
  | 'partner-capital'
  | 'profit'
  | 'sales'
  | 'purchases'
  | 'returns'
  | 'discounts'
  | 'commission'
  | 'donations'
  | 'stock-availability'
  | 'item-stock-ledger'
  | 'stock-valuation'
  | 'stock-adjustments'
  | 'inventory-in-out'
  | 'party-transactions-items'
  | 'chart-of-accounts'
  | 'annual-pack';

export type ReportExportFormat = 'pdf' | 'xlsx';

export interface ReportListItem {
  name: string;
  title: string;
}

export interface ReportCompanyHeader {
  name?: string;
  short_name?: string;
  address?: string;
}

export interface ReportHeader {
  company?: ReportCompanyHeader;
  generated_at?: string;
  generated_by?: string;
}

export interface ReportResponse<TData = Record<string, unknown>> {
  name: string;
  header?: ReportHeader;
  title: string;
  params?: Record<string, unknown>;
  data: TData;
}

export interface TrialBalanceRow {
  account: Ref;
  account_type: string;
  debit: MoneyString;
  credit: MoneyString;
}

export interface TrialBalanceData {
  as_on: DateString;
  rows: TrialBalanceRow[];
  total_debit: MoneyString;
  total_credit: MoneyString;
  is_balanced: boolean;
}

export interface ReportQueryParams {
  from?: DateString;
  to?: DateString;
  as_on?: DateString;
  account_id?: number;
  party_id?: number;
  item_id?: number;
  category_id?: number;
}

function buildCleanReportParams(
  params: ReportQueryParams,
): Record<string, string | number> {
  const cleaned: Record<string, string | number> = {};
  if (params.from) {
    cleaned.from = params.from;
  }
  if (params.to) {
    cleaned.to = params.to;
  }
  if (params.as_on) {
    cleaned.as_on = params.as_on;
  }
  if (params.account_id !== undefined) {
    cleaned.account_id = params.account_id;
  }
  if (params.party_id !== undefined) {
    cleaned.party_id = params.party_id;
  }
  if (params.item_id !== undefined) {
    cleaned.item_id = params.item_id;
  }
  if (params.category_id !== undefined) {
    cleaned.category_id = params.category_id;
  }
  return cleaned;
}

export const reportsKeys = {
  all: ['reports'] as const,
  list: () => [...reportsKeys.all, 'list'] as const,
  run: (name: string, params: ReportQueryParams) =>
    [...reportsKeys.all, 'run', name, params] as const,
};

export async function getReports(): Promise<ReportListItem[]> {
  const response = await apiClient.get<ReportListItem[]>('/reports');
  return response.data;
}

export function useReportsList() {
  return useQuery({
    queryKey: reportsKeys.list(),
    queryFn: getReports,
  });
}

export async function runReport<TData = Record<string, unknown>>(
  name: string,
  params: ReportQueryParams = {},
): Promise<ReportResponse<TData>> {
  const response = await apiClient.get<ReportResponse<TData>>(
    `/reports/${encodeURIComponent(name)}`,
    {
      params: {
        format: 'json',
        ...buildCleanReportParams(params),
      },
    },
  );
  return response.data;
}

export function useRunReport<TData = Record<string, unknown>>(
  name: string | undefined,
  params: ReportQueryParams,
  enabled = true,
) {
  return useQuery({
    queryKey: reportsKeys.run(name ?? '', params),
    queryFn: () => runReport<TData>(name as string, params),
    enabled: enabled && Boolean(name),
  });
}

export async function parseBlobApiError(error: unknown): Promise<CleanApiError> {
  if (
    axios.isAxiosError(error) &&
    error.response &&
    error.response.data instanceof Blob
  ) {
    try {
      const text = await error.response.data.text();
      const parsed = JSON.parse(text) as {
        error?: { code?: string; message?: string; fields?: Record<string, string> };
      };
      if (parsed?.error) {
        return {
          status: error.response.status,
          code: parsed.error.code || `HTTP_${error.response.status}`,
          message: parsed.error.message || 'Export failed.',
          fields: parsed.error.fields ?? {},
        };
      }
    } catch {
      // Fall through to standard parser
    }
  }
  return parseApiError(error);
}

export async function downloadReportFile(
  name: string,
  format: ReportExportFormat,
  params: ReportQueryParams = {},
): Promise<void> {
  const response = await apiClient.get<Blob>(
    `/reports/${encodeURIComponent(name)}`,
    {
      params: {
        format,
        ...buildCleanReportParams(params),
      },
      responseType: 'blob',
    },
  );

  const blob = response.data;
  const objectUrl = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = `${name}.${format}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(objectUrl);
}
