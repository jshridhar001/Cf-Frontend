import { useQuery } from '@tanstack/react-query';
import { dehaulmingKeys } from '@/features/field-view/api/query-keys';
import type { DehaulmingsResponse } from '@/features/field-view/types/dehaulming';
import apiClient from '@/lib/api-client';

export function useFieldDehaulmings(fieldId: string) {
  return useQuery({
    queryKey: dehaulmingKeys.list(fieldId),
    queryFn: async () => {
      const { data } = await apiClient.get<DehaulmingsResponse>('/v1/field-operations/dehaulmings', {
        params: { fieldId },
      });
      return data.data;
    },
    enabled: Boolean(fieldId),
    retry: false,
  });
}
