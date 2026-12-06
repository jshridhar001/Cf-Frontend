import { useQuery } from '@tanstack/react-query';
import { rougingKeys } from '@/features/field-view/api/query-keys';
import type { RougingsResponse } from '@/features/field-view/types/rouging';
import apiClient from '@/lib/api-client';

export function useFieldRougings(fieldId: string) {
  return useQuery({
    queryKey: rougingKeys.list(fieldId),
    queryFn: async () => {
      const { data } = await apiClient.get<RougingsResponse>('/v1/field-operations/rougings', {
        params: { fieldId },
      });
      return data.data;
    },
    enabled: Boolean(fieldId),
    retry: false,
  });
}
