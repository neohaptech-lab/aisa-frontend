import { useQuery } from '@tanstack/react-query';
import { apiClient } from './client';
import type { Item } from './items';

export async function getLowStock(): Promise<Item[]> {
  const response = await apiClient.get<Item[]>('/stock/low');
  return response.data;
}

export function useLowStock() {
  return useQuery({
    queryKey: ['stock', 'low'] as const,
    queryFn: getLowStock,
  });
}
