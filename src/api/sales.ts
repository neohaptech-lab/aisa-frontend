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
  QuantityString,
  Ref,
  UserRef,
  WarningOut,
} from './types';

export type SaleStatus = 'posted' | 'cancelled';
export type SaleDiscountType = 'percent' | 'amount';
export type SaleSettlementType =
  | 'cash'
  | 'credit'
  | 'advance'
  | 'party_payable';

export interface SalespersonRef {
  id: number;
  name: string;
}

export interface SaleLine {
  id: number;
  item_id: number;
  item: Ref;
  quantity: QuantityString;
  unit_price: MoneyString;
  line_amount: MoneyString;
  discount_type: SaleDiscountType | null;
  discount_value: MoneyString;
  discount_amount: MoneyString;
  bill_discount_share: MoneyString;
  net_amount: MoneyString;
  unit_cost: MoneyString;
  cost_amount: MoneyString;
  gross_profit: MoneyString;
  below_cost: boolean;
}

export interface SaleSettlement {
  type: SaleSettlementType;
  amount: MoneyString;
  cash_account_id?: number | null;
}

export interface Sale {
  id: number;
  number: string;
  ref_no: string | null;
  date: DateString;
  customer_id: number | null;
  customer: Ref | null;
  salesperson_id: number | null;
  salesperson: SalespersonRef | null;
  lines: SaleLine[];
  gross_total: MoneyString;
  line_discount_total: MoneyString;
  bill_discount_type?: SaleDiscountType | null;
  bill_discount_value: MoneyString;
  bill_discount_amount: MoneyString;
  net_total: MoneyString;
  cost_total: MoneyString;
  gross_profit: MoneyString;
  settlements: SaleSettlement[];
  paid_amount: MoneyString;
  balance_due: MoneyString;
  commission_amount: MoneyString;
  remarks?: string | null;
  status: SaleStatus;
  cancel_reason?: string | null;
  warnings?: WarningOut[];
  journal_id: number;
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
}

export interface SaleLineInput {
  item_id: number;
  quantity: QuantityString;
  unit_price?: MoneyString | null;
  line_amount?: MoneyString | null;
  discount_type?: SaleDiscountType | null;
  discount_value?: MoneyString;
}

export interface SaleSettlementInput {
  type: SaleSettlementType;
  amount: MoneyString;
  cash_account_id?: number | null;
}

export interface SaleInput {
  date: DateString;
  customer_id?: number | null;
  salesperson_id?: number | null;
  ref_no?: string | null;
  lines: SaleLineInput[];
  bill_discount_type?: SaleDiscountType | null;
  bill_discount_value?: MoneyString;
  settlements: SaleSettlementInput[];
  remarks?: string | null;
  confirm_warnings?: boolean;
}

export interface SaleCalculateResponse {
  lines: SaleLine[];
  gross_total: MoneyString;
  line_discount_total: MoneyString;
  bill_discount_amount: MoneyString;
  net_total: MoneyString;
  cost_total?: MoneyString;
  gross_profit?: MoneyString;
  settlement_total: MoneyString;
  settlement_difference: MoneyString;
  warnings: WarningOut[];
  blocks: WarningOut[];
}

export interface SaleReturnableLine {
  sale_line_id: number;
  item_id: number;
  sold_quantity: QuantityString;
  returned_quantity: QuantityString;
  returnable_quantity: QuantityString;
  unit_price: MoneyString;
  net_unit_price: MoneyString;
  unit_cost: MoneyString;
}

export interface SaleReturnableResponse {
  sale_id: number;
  lines: SaleReturnableLine[];
}

export type SalePage = PaginatedResponse<Sale>;

export const salesKeys = {
  all: ['sales'] as const,
  list: (params: ListParams) => [...salesKeys.all, 'list', params] as const,
  detail: (id: number) => [...salesKeys.all, 'detail', id] as const,
  returnable: (id: number) => [...salesKeys.all, 'returnable', id] as const,
};

export async function getSales(params: ListParams = {}): Promise<SalePage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<SalePage>('/sales', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
      ...(params.sort ? { sort: params.sort } : {}),
    },
  });
  return response.data;
}

export function useSales(params: ListParams = {}) {
  return useQuery({
    queryKey: salesKeys.list(params),
    queryFn: () => getSales(params),
    placeholderData: keepPreviousData,
  });
}

export async function getSale(id: number): Promise<Sale> {
  const response = await apiClient.get<Sale>(`/sales/${id}`);
  return response.data;
}

export function useSale(id: number | null, enabled = true) {
  return useQuery({
    queryKey: salesKeys.detail(id ?? 0),
    queryFn: () => getSale(id as number),
    enabled: enabled && id !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export async function getSaleReturnable(
  saleId: number,
): Promise<SaleReturnableResponse> {
  const response = await apiClient.get<SaleReturnableResponse>(
    `/sales/${saleId}/returnable`,
  );
  return response.data;
}

export function useSaleReturnable(saleId: number | null, enabled = true) {
  return useQuery({
    queryKey: salesKeys.returnable(saleId ?? 0),
    queryFn: () => getSaleReturnable(saleId as number),
    enabled: enabled && saleId !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export async function calculateSale(
  input: SaleInput,
): Promise<SaleCalculateResponse> {
  const response = await apiClient.post<SaleCalculateResponse>(
    '/sales/calculate',
    input,
  );
  return response.data;
}

export function useCalculateSale() {
  return useMutation({
    mutationFn: calculateSale,
  });
}

export async function createSale(input: SaleInput): Promise<Sale> {
  const response = await apiClient.post<Sale>('/sales', input);
  return response.data;
}

export function useCreateSale() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSale,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: salesKeys.all });
    },
  });
}

export async function cancelSale({
  id,
  reason,
}: {
  id: number;
  reason: string;
}): Promise<Sale> {
  const response = await apiClient.post<Sale>(`/sales/${id}/cancel`, {
    reason,
  });
  return response.data;
}

export function useCancelSale() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelSale,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: salesKeys.all });
    },
  });
}
