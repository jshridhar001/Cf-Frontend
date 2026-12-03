import { queryOptions, useQuery } from '@tanstack/react-query';
import type { Dehaulming, DehaulmingsResponse } from '@/features/field-operations/dehaulming/types';
import apiClient from '@/lib/api-client';
import { dehaulmingKeys } from './query-keys';

async function fetchDehaulmings(): Promise<Dehaulming[]> {
  const { data } = await apiClient.get<DehaulmingsResponse>('/v1/field-operations/dehaulmings');
  return data.data;
}

export function dehaulmingsQueryOptions() {
  return queryOptions({
    queryKey: dehaulmingKeys.list(),
    queryFn: fetchDehaulmings,
    staleTime: 1000 * 30,
    retry: false,
  });
}

export function useDehaulmings() {
  return useQuery(dehaulmingsQueryOptions());
}
