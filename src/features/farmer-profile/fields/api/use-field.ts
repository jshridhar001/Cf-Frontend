import { queryOptions, useQuery } from '@tanstack/react-query';
import { farmerFieldKeys } from '@/features/farmer-profile/fields/api/query-keys';
import type { FarmerField, FieldResponse } from '@/features/farmer-profile/fields/types';
import apiClient from '@/lib/api-client';

async function fetchField(id: string): Promise<FarmerField> {
  const { data } = await apiClient.get<FieldResponse>(`/v1/field-operations/fields/${id}`);
  return data.data;
}

export function fieldQueryOptions(id: string) {
  return queryOptions({
    queryKey: farmerFieldKeys.detail(id),
    queryFn: () => fetchField(id),
    enabled: Boolean(id),
    retry: false,
  });
}

export function useField(id: string | null) {
  return useQuery({
    ...fieldQueryOptions(id ?? ''),
    enabled: Boolean(id),
  });
}
