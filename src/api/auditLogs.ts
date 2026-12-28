import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiClient } from './client';
import type {
  DateString,
  DateTimeString,
  PaginatedResponse,
} from './types';

export interface AuditLogEntry {
  id: number;
  occurred_at: DateTimeString;
  user_id?: number | null;
  username?: string | null;
  action: string;
  module: string;
  record_ref?: string | null;
  summary?: string | null;
  old_values?: Record<string, unknown> | null;
  new_values?: Record<string, unknown> | null;
}

export interface AuditLogListParams {
  page?: number;
  page_size?: number;
  user_id?: number;
  module?: string;
  record_ref?: string;
  from?: DateString;
  to?: DateString;
}

export type AuditLogPage = PaginatedResponse<AuditLogEntry>;

export const auditLogsKeys = {
  all: ['audit-logs'] as const,
  list: (params: AuditLogListParams) =>
    [...auditLogsKeys.all, 'list', params] as const,
};

export async function getAuditLogs(
  params: AuditLogListParams = {},
): Promise<AuditLogPage> {
  const cleanedModule = params.module?.trim();
  const cleanedRecordRef = params.record_ref?.trim();

  const response = await apiClient.get<AuditLogPage>('/audit-logs', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(params.user_id !== undefined ? { user_id: params.user_id } : {}),
      ...(cleanedModule ? { module: cleanedModule } : {}),
      ...(cleanedRecordRef ? { record_ref: cleanedRecordRef } : {}),
      ...(params.from ? { from: params.from } : {}),
      ...(params.to ? { to: params.to } : {}),
    },
  });
  return response.data;
}

export function useAuditLogs(params: AuditLogListParams = {}) {
  return useQuery({
    queryKey: auditLogsKeys.list(params),
    queryFn: () => getAuditLogs(params),
    placeholderData: keepPreviousData,
  });
}
