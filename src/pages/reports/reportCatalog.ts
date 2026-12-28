export type ReportCategory =
  | 'Financial'
  | 'Ledgers'
  | 'Receivables / Payables'
  | 'Cash / Day Book'
  | 'Stock'
  | 'Sales & Purchases';

export type ReportFilterMode = 'date-range' | 'as-on' | 'none';
export type ReportEntityFilter = 'account' | 'party' | 'item';

export interface ReportCatalogMeta {
  category: ReportCategory;
  description: string;
  filterMode: ReportFilterMode;
  entityFilter?: ReportEntityFilter;
  autoFetch: boolean;
}

export const REPORT_CATEGORY_ORDER: ReportCategory[] = [
  'Financial',
  'Ledgers',
  'Receivables / Payables',
  'Cash / Day Book',
  'Stock',
  'Sales & Purchases',
];

export const REPORT_CATALOG_META: Record<string, ReportCatalogMeta> = {
  'trial-balance': {
    category: 'Financial',
    description: 'Account debit and credit balances as on a selected date.',
    filterMode: 'as-on',
    autoFetch: true,
  },
  'trading-profit-loss': {
    category: 'Financial',
    description: 'Gross profit, operating income, expenses, and net profit.',
    filterMode: 'date-range',
    autoFetch: true,
  },
  'balance-sheet': {
    category: 'Financial',
    description: 'Assets, liabilities, and equity position as on a date.',
    filterMode: 'as-on',
    autoFetch: true,
  },
  'partner-capital': {
    category: 'Financial',
    description: 'Partner opening capital, contributions, drawings, and profit share.',
    filterMode: 'date-range',
    autoFetch: true,
  },
  profit: {
    category: 'Financial',
    description: 'Daily or period profit summary across sales and costs.',
    filterMode: 'date-range',
    autoFetch: true,
  },
  'chart-of-accounts': {
    category: 'Financial',
    description: 'Structured list of all ledger accounts and types.',
    filterMode: 'none',
    autoFetch: true,
  },
  'annual-pack': {
    category: 'Financial',
    description: 'Combined annual financial statements summary.',
    filterMode: 'date-range',
    autoFetch: true,
  },
  commission: {
    category: 'Financial',
    description: 'Salesperson and agent commission earned and paid.',
    filterMode: 'date-range',
    autoFetch: true,
  },
  donations: {
    category: 'Financial',
    description: 'Donations recorded during the selected period.',
    filterMode: 'date-range',
    autoFetch: true,
  },
  'account-ledger': {
    category: 'Ledgers',
    description: 'Detailed debit, credit, and running balance for an account.',
    filterMode: 'date-range',
    entityFilter: 'account',
    autoFetch: false,
  },
  'party-ledger': {
    category: 'Ledgers',
    description: 'Customer or supplier transaction history and running balance.',
    filterMode: 'date-range',
    entityFilter: 'party',
    autoFetch: false,
  },
  'item-stock-ledger': {
    category: 'Ledgers',
    description: 'Item-wise stock movements, quantities, and running balance.',
    filterMode: 'date-range',
    entityFilter: 'item',
    autoFetch: false,
  },
  debtors: {
    category: 'Receivables / Payables',
    description: 'Customers with outstanding receivable balances.',
    filterMode: 'as-on',
    autoFetch: true,
  },
  creditors: {
    category: 'Receivables / Payables',
    description: 'Suppliers with outstanding payable balances.',
    filterMode: 'as-on',
    autoFetch: true,
  },
  'loans-given': {
    category: 'Receivables / Payables',
    description: 'Outstanding loans given to persons and recovery status.',
    filterMode: 'as-on',
    autoFetch: true,
  },
  'loans-taken': {
    category: 'Receivables / Payables',
    description: 'Outstanding loans taken from persons and repayment status.',
    filterMode: 'as-on',
    autoFetch: true,
  },
  'customer-advances': {
    category: 'Receivables / Payables',
    description: 'Unadjusted advances received from customers.',
    filterMode: 'as-on',
    autoFetch: true,
  },
  'cash-book': {
    category: 'Cash / Day Book',
    description: 'Cash and bank receipts, payments, and balances.',
    filterMode: 'date-range',
    autoFetch: true,
  },
  'day-book': {
    category: 'Cash / Day Book',
    description: 'Chronological register of daily vouchers and transactions.',
    filterMode: 'date-range',
    autoFetch: true,
  },
  'stock-availability': {
    category: 'Stock',
    description: 'Current on-hand quantities and availability by item.',
    filterMode: 'as-on',
    autoFetch: true,
  },
  'stock-valuation': {
    category: 'Stock',
    description: 'Inventory valuation summary as on a selected date.',
    filterMode: 'as-on',
    autoFetch: true,
  },
  'stock-adjustments': {
    category: 'Stock',
    description: 'Stock quantity and value adjustments for the period.',
    filterMode: 'date-range',
    autoFetch: true,
  },
  'inventory-in-out': {
    category: 'Stock',
    description: 'Summary of stock inflows and outflows over a period.',
    filterMode: 'date-range',
    autoFetch: true,
  },
  sales: {
    category: 'Sales & Purchases',
    description: 'Sales summary and totals for the selected period.',
    filterMode: 'date-range',
    autoFetch: true,
  },
  purchases: {
    category: 'Sales & Purchases',
    description: 'Purchase summary and totals for the selected period.',
    filterMode: 'date-range',
    autoFetch: true,
  },
  returns: {
    category: 'Sales & Purchases',
    description: 'Sale and purchase returns for the selected period.',
    filterMode: 'date-range',
    autoFetch: true,
  },
  discounts: {
    category: 'Sales & Purchases',
    description: 'Discounts allowed and received during the period.',
    filterMode: 'date-range',
    autoFetch: true,
  },
  'party-transactions-items': {
    category: 'Sales & Purchases',
    description: 'Supplier and customer transactions broken down by items.',
    filterMode: 'date-range',
    autoFetch: true,
  },
};

export function getReportMeta(name: string): ReportCatalogMeta {
  return (
    REPORT_CATALOG_META[name] ?? {
      category: 'Financial',
      description: 'Run report and view results.',
      filterMode: 'date-range',
      autoFetch: true,
    }
  );
}
