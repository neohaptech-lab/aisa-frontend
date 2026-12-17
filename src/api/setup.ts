import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from './client';
import type { DateString } from './types';

export interface FirstRunStatusResponse {
  required: boolean;
  edition?: string;
}

export interface FirstRunSetupInput {
  admin: {
    username: string;
    full_name: string;
    password: string;
  };
  company: {
    name: string;
    short_name: string;
  };
  fiscal_year: {
    start_date: DateString;
    end_date: DateString;
  };
}

export const setupKeys = {
  all: ['setup'] as const,
  firstRun: () => [...setupKeys.all, 'first-run'] as const,
};

export async function getFirstRunStatus(): Promise<FirstRunStatusResponse> {
  const response = await apiClient.get<FirstRunStatusResponse>(
    '/setup/first-run',
  );
  return response.data;
}

export function useFirstRunStatus(enabled = true) {
  return useQuery({
    queryKey: setupKeys.firstRun(),
    queryFn: getFirstRunStatus,
    enabled,
  });
}

export async function submitFirstRunSetup(
  input: FirstRunSetupInput,
): Promise<Record<string, unknown>> {
  const response = await apiClient.post<Record<string, unknown>>(
    '/setup/first-run',
    input,
  );
  return response.data;
}

export function useFirstRunSetup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: submitFirstRunSetup,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: setupKeys.all });
    },
  });
}
