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
} from './types';

export interface BackupRecord {
  id: number;
  file_name: string;
  kind: string;
  size_bytes: number;
  created_at: DateTimeString;
  status: string;
}

export type BackupListParams = ListParams;
export type BackupPage = PaginatedResponse<BackupRecord>;

export interface CreateBackupInput {
  remarks?: string | null;
}

export interface RestoreBackupResponse {
  backup_id: number;
  status: string;
}

export const backupsKeys = {
  all: ['backups'] as const,
  list: (params: BackupListParams) =>
    [...backupsKeys.all, 'list', params] as const,
};

export async function getBackups(
  params: BackupListParams = {},
): Promise<BackupPage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<BackupPage>('/backups', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
      ...(params.sort ? { sort: params.sort } : {}),
    },
  });
  return response.data;
}

export function useBackups(params: BackupListParams = {}) {
  return useQuery({
    queryKey: backupsKeys.list(params),
    queryFn: () => getBackups(params),
    placeholderData: keepPreviousData,
  });
}

export async function createBackup(
  input: CreateBackupInput = {},
): Promise<BackupRecord> {
  const response = await apiClient.post<BackupRecord>('/backups', {
    remarks: input.remarks ?? null,
  });
  return response.data;
}

export function useCreateBackup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBackup,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: backupsKeys.all });
    },
  });
}

export async function restoreBackup(
  backupId: number,
): Promise<RestoreBackupResponse> {
  const response = await apiClient.post<RestoreBackupResponse>(
    `/backups/${backupId}/restore`,
    { confirm: true },
  );
  return response.data;
}

export function useRestoreBackup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: restoreBackup,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: backupsKeys.all });
    },
  });
}
