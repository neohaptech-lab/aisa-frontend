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

export type PurchaseStatus = 'posted' | 'cancelled';
export type DiscountType = 'percent' | 'amount';
export type PurchaseSettlementType = 'cash' | 'credit' | 'party_receivable';

export interface PurchaseLine {
  id: number;
  item_id: number;
  item: Ref;
  quantity: QuantityString;
  unit_price: MoneyString;
  line_amount: MoneyString;
  discount_type: DiscountType | null;
  discount_value: MoneyString;
  discount_amount: MoneyString;
  bill_discount_share: MoneyString;
  direct_cost_share: MoneyString;
  net_amount: MoneyString;
  unit_cost: MoneyString;
}

export interface PurchaseDirectCost {
  account_id: number;
  account: Ref;
  amount: MoneyString;
  paid_from_cash_account_id: number | null;
}

export interface PurchaseSettlement {
  type: PurchaseSettlementType;
  amount: MoneyString;
  cash_account_id?: number | null;
}

export interface Purchase {
  id: number;
  number: string;
  ref_no: string | null;
  date: DateString;
  supplier_id: number;
  supplier: Ref;
  lines: PurchaseLine[];
  gross_total: MoneyString;
  line_discount_total: MoneyString;
  bill_discount_type: DiscountType | null;
  bill_discount_value: MoneyString;
  bill_discount_amount: MoneyString;
  direct_costs: PurchaseDirectCost[];
  direct_cost_total: MoneyString;
  net_total: MoneyString;
  settlements: PurchaseSettlement[];
  paid_amount: MoneyString;
  balance_due: MoneyString;
  remarks?: string | null;
  status: PurchaseStatus;
  cancel_reason?: string | null;
  journal_id: number;
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
}

export interface PurchaseLineInput {
  item_id: number;
  quantity: QuantityString;
  unit_price: MoneyString;
  discount_type?: DiscountType | null;
  discount_value?: MoneyString;
}

export interface PurchaseDirectCostInput {
  account_id: number;
  amount: MoneyString;
  paid_from_cash_account_id?: number | null;
}

export interface PurchaseSettlementInput {
  type: PurchaseSettlementType;
  amount: MoneyString;
  cash_account_id?: number | null;
}

export interface PurchaseInput {
  date: DateString;
  supplier_id: number;
  ref_no?: string | null;
  lines: PurchaseLineInput[];
  bill_discount_type?: DiscountType | null;
  bill_discount_value?: MoneyString;
  direct_costs?: PurchaseDirectCostInput[];
  settlements: PurchaseSettlementInput[];
  remarks?: string | null;
}

export interface PurchaseCalculateResponse {
  lines: PurchaseLine[];
  gross_total: MoneyString;
  line_discount_total: MoneyString;
  bill_discount_amount: MoneyString;
  direct_cost_total: MoneyString;
  net_total: MoneyString;
  settlement_difference: MoneyString;
  warnings: WarningOut[];
  blocks: WarningOut[];
}

export interface ReturnableLine {
  purchase_line_id: number;
  item_id: number;
  purchased_quantity: QuantityString;
  returned_quantity: QuantityString;
  returnable_quantity: QuantityString;
  unit_price: MoneyString;
  net_unit_price: MoneyString;
}

export interface PurchaseReturnableResponse {
  purchase_id: number;
  lines: ReturnableLine[];
}

export type PurchasePage = PaginatedResponse<Purchase>;

export const purchasesKeys = {
  all: ['purchases'] as const,
  list: (params: ListParams) => [...purchasesKeys.all, 'list', params] as const,
  detail: (id: number) => [...purchasesKeys.all, 'detail', id] as const,
  returnable: (id: number) =>
    [...purchasesKeys.all, 'returnable', id] as const,
};

export async function getPurchases(
  params: ListParams = {},
): Promise<PurchasePage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<PurchasePage>('/purchases', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
      ...(params.sort ? { sort: params.sort } : {}),
    },
  });
  return response.data;
}

export function usePurchases(params: ListParams = {}) {
  return useQuery({
    queryKey: purchasesKeys.list(params),
    queryFn: () => getPurchases(params),
    placeholderData: keepPreviousData,
  });
}

export async function getPurchase(id: number): Promise<Purchase> {
  const response = await apiClient.get<Purchase>(`/purchases/${id}`);
  return response.data;
}

export function usePurchase(id: number | null, enabled = true) {
  return useQuery({
    queryKey: purchasesKeys.detail(id ?? 0),
    queryFn: () => getPurchase(id as number),
    enabled: enabled && id !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export async function getPurchaseReturnable(
  purchaseId: number,
): Promise<PurchaseReturnableResponse> {
  const response = await apiClient.get<PurchaseReturnableResponse>(
    `/purchases/${purchaseId}/returnable`,
  );
  return response.data;
}

export function usePurchaseReturnable(purchaseId: number | null, enabled = true) {
  return useQuery({
    queryKey: purchasesKeys.returnable(purchaseId ?? 0),
    queryFn: () => getPurchaseReturnable(purchaseId as number),
    enabled: enabled && purchaseId !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export async function calculatePurchase(
  input: PurchaseInput,
): Promise<PurchaseCalculateResponse> {
  const response = await apiClient.post<PurchaseCalculateResponse>(
    '/purchases/calculate',
    input,
  );
  return response.data;
}

export function useCalculatePurchase() {
  return useMutation({
    mutationFn: calculatePurchase,
  });
}

export async function createPurchase(input: PurchaseInput): Promise<Purchase> {
  const response = await apiClient.post<Purchase>('/purchases', input);
  return response.data;
}

export function useCreatePurchase() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPurchase,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: purchasesKeys.all });
    },
  });
}

export async function cancelPurchase({
  id,
  reason,
}: {
  id: number;
  reason: string;
}): Promise<Purchase> {
  const response = await apiClient.post<Purchase>(`/purchases/${id}/cancel`, {
    reason,
  });
  return response.data;
}

export function useCancelPurchase() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelPurchase,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: purchasesKeys.all });
    },
  });
}
