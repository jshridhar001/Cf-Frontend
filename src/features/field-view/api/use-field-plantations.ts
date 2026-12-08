import { queryOptions, useQuery } from '@tanstack/react-query';
import { plantationKeys } from '@/features/field-view/api/query-keys';
import type { Plantation, PlantationsResponse } from '@/features/field-view/types/plantation';
import apiClient from '@/lib/api-client';

async function fetchFieldPlantations(fieldId: string): Promise<Plantation[]> {
  const { data } = await apiClient.get<PlantationsResponse>('/v1/field-operations/plantations', {
    params: { fieldId },
  });
  return data.data;
}

export function fieldPlantationsQueryOptions(fieldId: string) {
  return queryOptions({
    queryKey: plantationKeys.list(fieldId),
    queryFn: () => fetchFieldPlantations(fieldId),
    enabled: Boolean(fieldId),
    retry: false,
  });
}

export function useFieldPlantations(fieldId: string) {
  return useQuery(fieldPlantationsQueryOptions(fieldId));
}
