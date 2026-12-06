import { useQuery } from '@tanstack/react-query';
import { irrigationKeys } from '@/features/field-view/api/query-keys';
import type { IrrigationsResponse } from '@/features/field-view/types/irrigation';
import apiClient from '@/lib/api-client';

export function useFieldIrrigations(fieldId: string) {
  return useQuery({
    queryKey: irrigationKeys.list(fieldId),
    queryFn: async () => {
      const { data } = await apiClient.get<IrrigationsResponse>('/v1/field-operations/irrigations', {
        params: { fieldId },
      });
      return data.data;
    },
    enabled: Boolean(fieldId),
    retry: false,
  });
}
