import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { authKeys, type UserPrivileges } from './auth';
import { apiClient } from './client';
import type {
  DateTimeString,
  PaginatedResponse,
  UserRef,
  WarningOut,
} from './types';

export type UserRole = 'administrator' | 'operator';

export interface User {
  id: number;
  username: string;
  full_name: string;
  email?: string | null;
  phone?: string | null;
  role: UserRole;
  is_active: boolean;
  must_change_password: boolean;
  privileges?: UserPrivileges;
  last_login_at?: DateTimeString | null;
  warnings?: WarningOut[];
  version: number;
  created_at: DateTimeString;
  created_by?: UserRef | null;
  updated_at?: DateTimeString | null;
}

export interface UserCreateInput {
  username: string;
  full_name: string;
  email?: string | null;
  phone?: string | null;
  role: UserRole;
  password?: string | null;
  privileges?: Partial<UserPrivileges>;
}

export interface UserUpdateInput {
  username: string;
  full_name: string;
  email?: string | null;
  phone?: string | null;
  role: UserRole;
  privileges?: Partial<UserPrivileges>;
  version: number;
}

export interface UserListParams {
  page?: number;
  page_size?: number;
  search?: string;
  sort?: string;
}

export interface ResetUserPasswordResponse {
  user_id: number;
  must_change_password: boolean;
}

export type UserPage = PaginatedResponse<User>;

export const usersKeys = {
  all: ['users'] as const,
  list: (params: UserListParams) => [...usersKeys.all, 'list', params] as const,
  detail: (userId: number) => [...usersKeys.all, 'detail', userId] as const,
};

export async function getUsers(params: UserListParams = {}): Promise<UserPage> {
  const cleanedSearch = params.search?.trim();
  const response = await apiClient.get<UserPage>('/users', {
    params: {
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(cleanedSearch ? { search: cleanedSearch } : {}),
      ...(params.sort ? { sort: params.sort } : {}),
    },
  });
  return response.data;
}

export function useUsers(params: UserListParams = {}) {
  return useQuery({
    queryKey: usersKeys.list(params),
    queryFn: () => getUsers(params),
    placeholderData: keepPreviousData,
  });
}

export async function getUser(userId: number): Promise<User> {
  const response = await apiClient.get<User>(`/users/${userId}`);
  return response.data;
}

export function useUser(userId: number | null, enabled = true) {
  return useQuery({
    queryKey: usersKeys.detail(userId ?? 0),
    queryFn: () => getUser(userId as number),
    enabled: enabled && userId !== null,
    staleTime: 0,
    gcTime: 0,
  });
}

export async function createUser(input: UserCreateInput): Promise<User> {
  const response = await apiClient.post<User>('/users', input);
  return response.data;
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: usersKeys.all });
    },
  });
}

export async function updateUser({
  id,
  data,
}: {
  id: number;
  data: UserUpdateInput;
}): Promise<User> {
  const response = await apiClient.put<User>(`/users/${id}`, data);
  return response.data;
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateUser,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: usersKeys.all });
      void queryClient.invalidateQueries({ queryKey: authKeys.me() });
    },
  });
}

export async function activateUser(userId: number): Promise<User> {
  const response = await apiClient.post<User>(`/users/${userId}/activate`);
  return response.data;
}

export function useActivateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: activateUser,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: usersKeys.all });
    },
  });
}

export async function deactivateUser(userId: number): Promise<User> {
  const response = await apiClient.post<User>(`/users/${userId}/deactivate`);
  return response.data;
}

export function useDeactivateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deactivateUser,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: usersKeys.all });
    },
  });
}

export async function resetUserPassword({
  userId,
  newPassword,
}: {
  userId: number;
  newPassword: string;
}): Promise<ResetUserPasswordResponse> {
  const response = await apiClient.post<ResetUserPasswordResponse>(
    `/users/${userId}/reset-password`,
    { new_password: newPassword },
  );
  return response.data;
}

export function useResetUserPassword() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: resetUserPassword,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: usersKeys.all });
    },
  });
}
