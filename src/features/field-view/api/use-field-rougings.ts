import { queryOptions, useQuery } from '@tanstack/react-query';
import { rougingKeys } from '@/features/field-view/api/query-keys';
import type { Rouging, RougingsResponse } from '@/features/field-view/types/rouging';
import apiClient from '@/lib/api-client';

async function fetchFieldRougings(fieldId: string): Promise<Rouging[]> {
  const { data } = await apiClient.get<RougingsResponse>('/v1/field-operations/rougings', {
    params: { fieldId },
  });
  return data.data;
}

export function fieldRougingsQueryOptions(fieldId: string) {
  return queryOptions({
    queryKey: rougingKeys.list(fieldId),
    queryFn: () => fetchFieldRougings(fieldId),
    enabled: Boolean(fieldId),
    retry: false,
  });
}

export function useFieldRougings(fieldId: string) {
  return useQuery(fieldRougingsQueryOptions(fieldId));
}
