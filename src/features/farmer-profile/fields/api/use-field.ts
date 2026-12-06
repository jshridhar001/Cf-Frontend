import { useQuery } from '@tanstack/react-query';
import { farmerFieldKeys } from '@/features/farmer-profile/fields/api/query-keys';
import type { FieldResponse } from '@/features/farmer-profile/fields/types';
import apiClient from '@/lib/api-client';

export function useField(id: string | null) {
  return useQuery({
    queryKey: farmerFieldKeys.detail(id ?? ''),
    queryFn: async () => {
      const { data } = await apiClient.get<FieldResponse>(`/v1/field-operations/fields/${id}`);
      return data.data;
    },
    enabled: Boolean(id),
    retry: false,
  });
}
