import { queryOptions, useQuery } from '@tanstack/react-query';
import type { Plantation, PlantationsResponse } from '@/features/field-operations/plantation/types';
import apiClient from '@/lib/api-client';
import { plantationKeys } from './query-keys';

async function fetchPlantations(): Promise<Plantation[]> {
  const { data } = await apiClient.get<PlantationsResponse>('/v1/field-operations/plantations');
  return data.data;
}

export function plantationsQueryOptions() {
  return queryOptions({
    queryKey: plantationKeys.list(),
    queryFn: fetchPlantations,
    staleTime: 1000 * 30,
    retry: false,
  });
}

export function usePlantations() {
  return useQuery(plantationsQueryOptions());
}
