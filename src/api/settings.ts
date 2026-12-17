import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from './client';
import type { Ref, WarningOut } from './types';

export interface CompanyProfile {
  name: string;
  short_name: string;
  address: string | null;
  phones: string[];
  email: string | null;
  ntn: string | null;
  logo_url: string | null;
  warnings?: WarningOut[];
  version: number;
}

export interface CompanyProfileUpdate {
  name: string;
  short_name: string;
  address?: string | null;
  phones?: string[];
  email?: string | null;
  ntn?: string | null;
  version: number;
}

export const DEFAULT_ACCOUNT_ROLES = [
  {
    role: 'cash_in_hand',
    field: 'cash_in_hand_id',
    label: 'Cash in hand',
  },
  {
    role: 'sales',
    field: 'sales_id',
    label: 'Sales',
  },
  {
    role: 'sales_return',
    field: 'sales_return_id',
    label: 'Sales return',
  },
  {
    role: 'sales_discount',
    field: 'sales_discount_id',
    label: 'Sales discount',
  },
  {
    role: 'discount_received',
    field: 'discount_received_id',
    label: 'Discount received',
  },
  {
    role: 'purchase_return',
    field: 'purchase_return_id',
    label: 'Purchase return',
  },
  {
    role: 'inventory',
    field: 'inventory_id',
    label: 'Inventory',
  },
  {
    role: 'cogs',
    field: 'cogs_id',
    label: 'Cost of goods sold',
  },
  {
    role: 'customer_receivables',
    field: 'customer_receivables_id',
    label: 'Customer receivables',
  },
  {
    role: 'supplier_payables',
    field: 'supplier_payables_id',
    label: 'Supplier payables',
  },
  {
    role: 'customer_advances',
    field: 'customer_advances_id',
    label: 'Customer advances',
  },
  {
    role: 'advances_to_suppliers',
    field: 'advances_to_suppliers_id',
    label: 'Advances to suppliers',
  },
  {
    role: 'loans_to_persons',
    field: 'loans_to_persons_id',
    label: 'Loans to persons',
  },
  {
    role: 'loans_from_persons',
    field: 'loans_from_persons_id',
    label: 'Loans from persons',
  },
  {
    role: 'stock_gain',
    field: 'stock_gain_id',
    label: 'Stock gain',
  },
  {
    role: 'stock_loss',
    field: 'stock_loss_id',
    label: 'Stock loss',
  },
  {
    role: 'commission_expense',
    field: 'commission_expense_id',
    label: 'Commission expense',
  },
  {
    role: 'commission_payable',
    field: 'commission_payable_id',
    label: 'Commission payable',
  },
  {
    role: 'commission_income',
    field: 'commission_income_id',
    label: 'Commission income',
  },
  {
    role: 'donation',
    field: 'donation_id',
    label: 'Donation',
  },
  {
    role: 'opening_balance_equity',
    field: 'opening_balance_equity_id',
    label: 'Opening balance equity',
  },
  {
    role: 'profit_and_loss_summary',
    field: 'profit_and_loss_summary_id',
    label: 'Profit and loss summary',
  },
] as const;

export type DefaultAccountRole =
  (typeof DEFAULT_ACCOUNT_ROLES)[number]['role'];
export type DefaultAccountField =
  (typeof DEFAULT_ACCOUNT_ROLES)[number]['field'];

export interface DefaultAccountsData {
  mappings: Record<DefaultAccountRole, Ref | null>;
  version: number;
  warnings?: WarningOut[];
}

export type DefaultAccountsUpdate = Partial<
  Record<DefaultAccountField, number | null>
> & {
  version: number;
};

export const DOCUMENT_PREFIX_FIELDS = [
  { key: 'sale', label: 'Sale' },
  { key: 'sale_return', label: 'Sale return' },
  { key: 'purchase', label: 'Purchase' },
  { key: 'purchase_return', label: 'Purchase return' },
  { key: 'journal', label: 'Journal' },
  { key: 'receipt', label: 'Receipt' },
  { key: 'payment', label: 'Payment' },
  { key: 'advance', label: 'Advance' },
  { key: 'cash_transfer', label: 'Cash transfer' },
  { key: 'set_off', label: 'Set-off' },
  { key: 'loan', label: 'Loan' },
  { key: 'expense', label: 'Expense' },
  { key: 'income', label: 'Income' },
  { key: 'stock_adjustment', label: 'Stock adjustment' },
  { key: 'donation', label: 'Donation' },
  { key: 'commission_payment', label: 'Commission payment' },
] as const;

export type DocumentPrefixKey = (typeof DOCUMENT_PREFIX_FIELDS)[number]['key'];

export interface DocumentPrefixesData {
  prefixes: Record<DocumentPrefixKey, string | null>;
  version: number;
  warnings?: WarningOut[];
}

export type DocumentPrefixesUpdate = Partial<
  Record<DocumentPrefixKey, string | null>
> & {
  version: number;
};

export const settingsKeys = {
  all: ['settings'] as const,
  company: () => [...settingsKeys.all, 'company'] as const,
  defaultAccounts: () => [...settingsKeys.all, 'default-accounts'] as const,
  documentPrefixes: () => [...settingsKeys.all, 'document-prefixes'] as const,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseAccountRef(value: unknown): Ref | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return { id: value, code: '', name: '' };
  }
  if (isRecord(value) && typeof value.id === 'number') {
    return {
      id: value.id,
      code: typeof value.code === 'string' ? value.code : '',
      name: typeof value.name === 'string' ? value.name : '',
    };
  }
  return null;
}

function parseWarnings(value: unknown): WarningOut[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }
  const result: WarningOut[] = [];
  for (const entry of value) {
    if (
      isRecord(entry) &&
      typeof entry.code === 'string' &&
      typeof entry.message === 'string'
    ) {
      result.push({
        code: entry.code,
        message: entry.message,
        line: typeof entry.line === 'number' ? entry.line : null,
      });
    }
  }
  return result.length > 0 ? result : undefined;
}

function normalizeDefaultAccounts(payload: unknown): DefaultAccountsData {
  const root = isRecord(payload) ? payload : {};
  const nested = isRecord(root.accounts)
    ? root.accounts
    : isRecord(root.mappings)
      ? root.mappings
      : root;

  const mappings = {} as Record<DefaultAccountRole, Ref | null>;
  for (const item of DEFAULT_ACCOUNT_ROLES) {
    const rawByRole = nested[item.role] ?? root[item.role];
    const rawByField = nested[item.field] ?? root[item.field];
    mappings[item.role] = parseAccountRef(rawByRole ?? rawByField);
  }

  return {
    mappings,
    version: typeof root.version === 'number' ? root.version : 1,
    warnings: parseWarnings(root.warnings),
  };
}

function normalizeDocumentPrefixes(payload: unknown): DocumentPrefixesData {
  const root = isRecord(payload) ? payload : {};
  const nested = isRecord(root.prefixes) ? root.prefixes : root;

  const prefixes = {} as Record<DocumentPrefixKey, string | null>;
  for (const item of DOCUMENT_PREFIX_FIELDS) {
    const raw = nested[item.key] ?? root[item.key];
    if (typeof raw === 'string') {
      prefixes[item.key] = raw;
    } else if (isRecord(raw) && typeof raw.prefix === 'string') {
      prefixes[item.key] = raw.prefix;
    } else {
      prefixes[item.key] = null;
    }
  }

  return {
    prefixes,
    version: typeof root.version === 'number' ? root.version : 1,
    warnings: parseWarnings(root.warnings),
  };
}

export function resolveCompanyLogoUrl(
  logoUrl: string | null | undefined,
  cacheBust?: number,
): string | null {
  if (!logoUrl) {
    return null;
  }

  let resolved = logoUrl;
  if (
    !logoUrl.startsWith('http://') &&
    !logoUrl.startsWith('https://') &&
    !logoUrl.startsWith('data:')
  ) {
    const rawBase = String(import.meta.env.VITE_API_URL ?? '').replace(
      /\/+$/,
      '',
    );
    if (logoUrl.startsWith('/api/v1/') && rawBase.endsWith('/api/v1')) {
      const originBase = rawBase.slice(0, -'/api/v1'.length);
      resolved = `${originBase}${logoUrl}`;
    } else if (logoUrl.startsWith('/')) {
      resolved = `${rawBase}${logoUrl}`;
    } else {
      resolved = `${rawBase}/${logoUrl}`;
    }
  }

  if (cacheBust !== undefined) {
    const separator = resolved.includes('?') ? '&' : '?';
    return `${resolved}${separator}v=${cacheBust}`;
  }
  return resolved;
}

export async function getCompanyProfile(): Promise<CompanyProfile> {
  const response = await apiClient.get<CompanyProfile>('/settings/company');
  return response.data;
}

export function useCompanyProfile() {
  return useQuery({
    queryKey: settingsKeys.company(),
    queryFn: getCompanyProfile,
  });
}

export async function updateCompanyProfile(
  data: CompanyProfileUpdate,
): Promise<CompanyProfile> {
  const response = await apiClient.put<CompanyProfile>(
    '/settings/company',
    data,
  );
  return response.data;
}

export function useUpdateCompanyProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateCompanyProfile,
    onSuccess: (saved) => {
      queryClient.setQueryData(settingsKeys.company(), saved);
      void queryClient.invalidateQueries({ queryKey: settingsKeys.company() });
    },
  });
}

export async function uploadCompanyLogo(file: File): Promise<CompanyProfile> {
  const formData = new FormData();
  formData.append('file', file);
  const response = await apiClient.post<CompanyProfile>(
    '/settings/company/logo',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    },
  );
  return response.data;
}

export function useUploadCompanyLogo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: uploadCompanyLogo,
    onSuccess: (saved) => {
      queryClient.setQueryData(settingsKeys.company(), saved);
      void queryClient.invalidateQueries({ queryKey: settingsKeys.company() });
    },
  });
}

export async function getDefaultAccounts(): Promise<DefaultAccountsData> {
  const response = await apiClient.get<unknown>('/settings/default-accounts');
  return normalizeDefaultAccounts(response.data);
}

export function useDefaultAccounts() {
  return useQuery({
    queryKey: settingsKeys.defaultAccounts(),
    queryFn: getDefaultAccounts,
  });
}

export async function updateDefaultAccounts(
  data: DefaultAccountsUpdate,
): Promise<DefaultAccountsData> {
  const response = await apiClient.put<unknown>(
    '/settings/default-accounts',
    data,
  );
  return normalizeDefaultAccounts(response.data);
}

export function useUpdateDefaultAccounts() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateDefaultAccounts,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: settingsKeys.defaultAccounts(),
      });
    },
  });
}

export async function getDocumentPrefixes(): Promise<DocumentPrefixesData> {
  const response = await apiClient.get<unknown>('/settings/document-prefixes');
  return normalizeDocumentPrefixes(response.data);
}

export function useDocumentPrefixes() {
  return useQuery({
    queryKey: settingsKeys.documentPrefixes(),
    queryFn: getDocumentPrefixes,
  });
}

export async function updateDocumentPrefixes(
  data: DocumentPrefixesUpdate,
): Promise<DocumentPrefixesData> {
  const response = await apiClient.put<unknown>(
    '/settings/document-prefixes',
    data,
  );
  return normalizeDocumentPrefixes(response.data);
}

export function useUpdateDocumentPrefixes() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateDocumentPrefixes,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: settingsKeys.documentPrefixes(),
      });
    },
  });
}
