import { queryOptions, useQuery } from '@tanstack/react-query';
import type { Irrigation, IrrigationsResponse } from '@/features/field-operations/irrigation/types';
import apiClient from '@/lib/api-client';
import { irrigationKeys } from './query-keys';

async function fetchIrrigations(): Promise<Irrigation[]> {
  const { data } = await apiClient.get<IrrigationsResponse>('/v1/field-operations/irrigations');
  return data.data;
}

export function irrigationsQueryOptions() {
  return queryOptions({
    queryKey: irrigationKeys.list(),
    queryFn: fetchIrrigations,
    staleTime: 1000 * 30,
    retry: false,
  });
}

export function useIrrigations() {
  return useQuery(irrigationsQueryOptions());
}
