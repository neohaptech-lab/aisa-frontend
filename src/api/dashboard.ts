import { useQuery } from '@tanstack/react-query';
import { apiClient } from './client';
import type {
  DateString,
  DateTimeString,
  MoneyString,
  QuantityString,
} from './types';

export interface DashboardPeriodSummary {
  sales: MoneyString;
  purchases: MoneyString;
  expenses: MoneyString;
  gross_profit: MoneyString;
}

export interface CashBalanceItem {
  cash_account_id: number;
  name: string;
  kind: string;
  balance: MoneyString;
}

export interface LowStockItem {
  item_id: number;
  code: string;
  name: string;
  quantity: QuantityString;
  min_stock: QuantityString;
}

export interface OverdueLoanItem {
  loan_id: number;
  party: string;
  outstanding: MoneyString;
  expected_repayment_date: DateString;
}

export interface OverdueReceivableItem {
  party_id: number;
  party: string;
  amount: MoneyString;
  age_days: number;
}

export interface MonthlyChartItem {
  month: string;
  sales: MoneyString;
  gross_profit: MoneyString;
  net_profit: MoneyString;
}

export interface DashboardResponse {
  as_of: DateTimeString;
  edition: string;
  version: string;
  today: DashboardPeriodSummary;
  this_month: DashboardPeriodSummary;
  cash_balances: CashBalanceItem[];
  total_receivables: MoneyString;
  total_payables: MoneyString;
  total_customer_advances: MoneyString;
  low_stock: LowStockItem[];
  overdue_loans?: OverdueLoanItem[];
  overdue_receivables?: OverdueReceivableItem[];
  monthly_chart?: MonthlyChartItem[];
}

export const dashboardKeys = {
  all: ['dashboard'] as const,
  summary: () => [...dashboardKeys.all, 'summary'] as const,
};

export async function getDashboard(): Promise<DashboardResponse> {
  const response = await apiClient.get<DashboardResponse>('/dashboard');
  return response.data;
}

export function useDashboard() {
  return useQuery({
    queryKey: dashboardKeys.summary(),
    queryFn: getDashboard,
  });
}
