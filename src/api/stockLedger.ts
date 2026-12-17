import { useQuery } from '@tanstack/react-query';
import { apiClient } from './client';
import type {
  DateString,
  MoneyString,
  QuantityString,
  Ref,
} from './types';

export interface StockLedgerRow {
  date: DateString;
  number: string;
  source: string;
  source_id: number;
  quantity_in: QuantityString;
  quantity_out: QuantityString;
  unit_cost: MoneyString;
  balance_quantity: QuantityString;
  balance_value: MoneyString;
  average_cost: MoneyString;
}

export interface StockLedger {
  item: Ref;
  from: DateString | null;
  to: DateString | null;
  opening_quantity: QuantityString;
  opening_value: MoneyString;
  rows: StockLedgerRow[];
  closing_quantity: QuantityString;
  closing_value: MoneyString;
}

export interface StockLedgerParams {
  from?: DateString;
  to?: DateString;
}

export async function getStockLedger(
  itemId: number,
  params: StockLedgerParams = {},
): Promise<StockLedger> {
  const response = await apiClient.get<StockLedger>(
    `/stock/items/${itemId}/ledger`,
    {
      params: {
        ...(params.from ? { from: params.from } : {}),
        ...(params.to ? { to: params.to } : {}),
      },
    },
  );
  return response.data;
}

export function useStockLedger(
  itemId: number | null,
  params: StockLedgerParams = {},
) {
  return useQuery({
    queryKey: ['stock-ledger', itemId, params] as const,
    queryFn: () => getStockLedger(itemId as number, params),
    enabled: itemId !== null,
  });
}
