import { useQuery } from '@tanstack/react-query';
import { fieldVisitKeys } from '@/features/field-view/api/query-keys';
import type { FieldVisitsResponse } from '@/features/field-view/types/field-visit';
import apiClient from '@/lib/api-client';

export function useFieldVisits(fieldId: string) {
  return useQuery({
    queryKey: fieldVisitKeys.list(fieldId),
    queryFn: async () => {
      const { data } = await apiClient.get<FieldVisitsResponse>('/v1/field-operations/field-visits', {
        params: { fieldId },
      });
      return data.data;
    },
    enabled: Boolean(fieldId),
    retry: false,
  });
}
