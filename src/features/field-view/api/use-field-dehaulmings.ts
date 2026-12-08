import { queryOptions, useQuery } from '@tanstack/react-query';
import { dehaulmingKeys } from '@/features/field-view/api/query-keys';
import type { Dehaulming, DehaulmingsResponse } from '@/features/field-view/types/dehaulming';
import apiClient from '@/lib/api-client';

async function fetchFieldDehaulmings(fieldId: string): Promise<Dehaulming[]> {
  const { data } = await apiClient.get<DehaulmingsResponse>('/v1/field-operations/dehaulmings', {
    params: { fieldId },
  });
  return data.data;
}

export function fieldDehaulmingsQueryOptions(fieldId: string) {
  return queryOptions({
    queryKey: dehaulmingKeys.list(fieldId),
    queryFn: () => fetchFieldDehaulmings(fieldId),
    enabled: Boolean(fieldId),
    retry: false,
  });
}

export function useFieldDehaulmings(fieldId: string) {
  return useQuery(fieldDehaulmingsQueryOptions(fieldId));
}
