import { queryOptions, useQuery } from '@tanstack/react-query';
import { irrigationKeys } from '@/features/field-view/api/query-keys';
import type { Irrigation, IrrigationsResponse } from '@/features/field-view/types/irrigation';
import apiClient from '@/lib/api-client';

async function fetchFieldIrrigations(fieldId: string): Promise<Irrigation[]> {
  const { data } = await apiClient.get<IrrigationsResponse>('/v1/field-operations/irrigations', {
    params: { fieldId },
  });
  return data.data;
}

export function fieldIrrigationsQueryOptions(fieldId: string) {
  return queryOptions({
    queryKey: irrigationKeys.list(fieldId),
    queryFn: () => fetchFieldIrrigations(fieldId),
    enabled: Boolean(fieldId),
    retry: false,
  });
}

export function useFieldIrrigations(fieldId: string) {
  return useQuery(fieldIrrigationsQueryOptions(fieldId));
}
