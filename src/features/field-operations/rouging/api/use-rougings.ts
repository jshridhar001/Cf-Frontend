import { queryOptions, useQuery } from '@tanstack/react-query';
import type { Rouging, RougingsResponse } from '@/features/field-operations/rouging/types';
import apiClient from '@/lib/api-client';
import { rougingKeys } from './query-keys';

async function fetchRougings(): Promise<Rouging[]> {
  const { data } = await apiClient.get<RougingsResponse>('/v1/field-operations/rougings');
  return data.data;
}

export function rougingsQueryOptions() {
  return queryOptions({
    queryKey: rougingKeys.list(),
    queryFn: fetchRougings,
    staleTime: 1000 * 30,
    retry: false,
  });
}

export function useRougings() {
  return useQuery(rougingsQueryOptions());
}
