import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { apiClient } from './client';
import type {
  DateTimeString,
  ListParams,
  PaginatedResponse,
  UserRef,
  WarningOut,
} from './types';

export type AccountType =
  | 'asset'
  | 'liability'
  | 'equity'
  | 'income'
  | 'expense';

export type AccountLevel = 'type' | 'group' | 'ledger';

export type AccountNature = 'direct' | 'indirect';

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  asset: 'Asset',
  liability: 'Liability',
  equity: 'Equity',
  income: 'Income',
  expense: 'Expense',
};

export const ACCOUNT_LEVEL_LABELS: Record<AccountLevel, string> = {
  type: 'Account type',
  group: 'Account group',
  ledger: 'Ledger account',
};

export interface Account {
  id: number;
  code: string;
  name: string;
  level: AccountLevel;
  account_type: AccountType;
  parent_id: number | null;
  nature: AccountNature | null;
  is_system: boolean;
  is_active: boolean;
  is_postable: boolean;
  party_sub_ledger: boolean;
  warnings?: WarningOut[];
  version: number;
  created_at: DateTimeString;
  created_by: UserRef | null;
  updated_at?: DateTimeString | null;
}

export interface AccountTreeNode extends Account {
  children?: AccountTreeNode[];
}

export interface AccountInput {
  code: string;
  name: string;
  level: 'group' | 'ledger';
  account_type: AccountType;
  parent_id: number;
  nature?: AccountNature | null;
  party_sub_ledger?: boolean;
}

export interface AccountUpdate extends AccountInput {
  version: number;
}

export interface AccountListParams extends ListParams {
  account_type?: AccountType;
  level?: AccountLevel;
  is_postable?: boolean;
  is_active?: boolean;
  parent_id?: number;
  tree?: boolean;
}

export interface AccountTreeParams {
  search?: string;
  account_type?: AccountType;
  is_active?: boolean;
}

export type AccountPage = PaginatedResponse<Account>;

export const accountsKeys = {
  all: ['accounts'] as const,
  list: (params: AccountListParams) =>
    [...accountsKeys.all, 'list', params] as const,
  tree: (params: AccountTreeParams) =>
    [...accountsKeys.all, 'tree', params] as const,
  detail: (accountId: number) =>
    [...accountsKeys.all, 'detail', accountId] as const,
};

function cleanTreeChildren(nodes: AccountTreeNode[]): AccountTreeNode[] {
  return nodes.map((node) => {
    const nested =
      node.children && node.children.length > 0
        ? cleanTreeChildren(node.children)
        : undefined;
    const { children: _ignored, ...rest } = node;
    return nested && nested.length > 0 ? { ...rest, children: nested } : rest;
  });
}

function buildAccountTreeFromFlat(items: AccountTreeNode[]): AccountTreeNode[] {
  const byId = new Map<number, AccountTreeNode>();
  const childrenByParent = new Map<number, AccountTreeNode[]>();

  for (const item of items) {
    const { children: _ignored, ...rest } = item;
    byId.set(item.id, rest);
  }

  const roots: AccountTreeNode[] = [];
  for (const item of items) {
    const cleanItem = byId.get(item.id);
    if (!cleanItem) {
      continue;
    }
    if (item.parent_id !== null && byId.has(item.parent_id)) {
      const siblings = childrenByParent.get(item.parent_id) ?? [];
      siblings.push(cleanItem);
      childrenByParent.set(item.parent_id, siblings);
    } else {
      roots.push(cleanItem);
    }
  }

  const attach = (node: AccountTreeNode): AccountTreeNode => {
    const kids = childrenByParent.get(node.id);
    if (!kids || kids.length === 0) {
      return node;
    }
    return {
      ...node,
      children: kids.map(attach),
    };
  };

  return roots.map(attach);
}

export function normalizeAccountTree(
  rawItems: AccountTreeNode[],
): AccountTreeNode[] {
  const hasNestedChildren = rawItems.some(
    (item) => Array.isArray(item.children) && item.children.length > 0,
  );
  if (hasNestedChildren) {
    return cleanTreeChildren(rawItems);
  }
  return buildAccountTreeFromFlat(rawItems);
}

export function flattenAccountTree(nodes: AccountTreeNode[]): Account[] {
  const result: Account[] = [];
  const walk = (list: AccountTreeNode[]) => {
    for (const node of list) {
      const { children, ...account } = node;
      result.push(account);
      if (children && children.length > 0) {
        walk(children);
      }
    }
  };
  walk(nodes);
  return result;
}

export async function getAccounts(
  params: AccountListParams = {},
): Promise<AccountPage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<AccountPage>('/accounts', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
      ...(params.sort ? { sort: params.sort } : {}),
      ...(params.account_type !== undefined
        ? { account_type: params.account_type }
        : {}),
      ...(params.level !== undefined ? { level: params.level } : {}),
      ...(params.is_postable !== undefined
        ? { is_postable: params.is_postable }
        : {}),
      ...(params.is_active !== undefined
        ? { is_active: params.is_active }
        : {}),
      ...(params.parent_id !== undefined
        ? { parent_id: params.parent_id }
        : {}),
      ...(params.tree !== undefined ? { tree: params.tree } : {}),
    },
  });
  return response.data;
}

export function useAccounts(params: AccountListParams = {}, enabled = true) {
  return useQuery({
    queryKey: accountsKeys.list(params),
    queryFn: () => getAccounts(params),
    enabled,
    placeholderData: keepPreviousData,
  });
}

export async function getAccountTree(
  params: AccountTreeParams = {},
): Promise<AccountTreeNode[]> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<
    PaginatedResponse<AccountTreeNode> | AccountTreeNode[]
  >('/accounts', {
    params: {
      tree: true,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
      ...(params.account_type !== undefined
        ? { account_type: params.account_type }
        : {}),
      ...(params.is_active !== undefined
        ? { is_active: params.is_active }
        : {}),
    },
  });
  const payload = response.data;
  const rawItems = Array.isArray(payload) ? payload : (payload.items ?? []);
  return normalizeAccountTree(rawItems);
}

export function useAccountTree(params: AccountTreeParams = {}, enabled = true) {
  return useQuery({
    queryKey: accountsKeys.tree(params),
    queryFn: () => getAccountTree(params),
    enabled,
    placeholderData: keepPreviousData,
  });
}

export async function getAccount(accountId: number): Promise<Account> {
  const response = await apiClient.get<Account>(`/accounts/${accountId}`);
  return response.data;
}

export function useAccount(accountId: number | null, enabled = true) {
  return useQuery({
    queryKey: accountsKeys.detail(accountId ?? 0),
    queryFn: () => getAccount(accountId as number),
    enabled: enabled && accountId !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export async function createAccount(input: AccountInput): Promise<Account> {
  const response = await apiClient.post<Account>('/accounts', input);
  return response.data;
}

export function useCreateAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createAccount,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: accountsKeys.all });
    },
  });
}

export async function updateAccount({
  id,
  data,
}: {
  id: number;
  data: AccountUpdate;
}): Promise<Account> {
  const response = await apiClient.put<Account>(`/accounts/${id}`, data);
  return response.data;
}

export function useUpdateAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateAccount,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: accountsKeys.all });
    },
  });
}

export async function activateAccount(accountId: number): Promise<Account> {
  const response = await apiClient.post<Account>(
    `/accounts/${accountId}/activate`,
  );
  return response.data;
}

export function useActivateAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: activateAccount,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: accountsKeys.all });
    },
  });
}

export async function deactivateAccount(accountId: number): Promise<Account> {
  const response = await apiClient.post<Account>(
    `/accounts/${accountId}/deactivate`,
  );
  return response.data;
}

export function useDeactivateAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deactivateAccount,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: accountsKeys.all });
    },
  });
}
