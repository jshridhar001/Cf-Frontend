import { queryOptions, useQuery } from '@tanstack/react-query';
import { fieldVisitKeys } from '@/features/field-view/api/query-keys';
import type { FieldVisit, FieldVisitsResponse } from '@/features/field-view/types/field-visit';
import apiClient from '@/lib/api-client';

async function fetchFieldVisits(fieldId: string): Promise<FieldVisit[]> {
  const { data } = await apiClient.get<FieldVisitsResponse>('/v1/field-operations/field-visits', {
    params: { fieldId },
  });
  return data.data;
}

export function fieldVisitsByFieldQueryOptions(fieldId: string) {
  return queryOptions({
    queryKey: fieldVisitKeys.list(fieldId),
    queryFn: () => fetchFieldVisits(fieldId),
    enabled: Boolean(fieldId),
    retry: false,
  });
}

export function useFieldVisits(fieldId: string, enabled = true) {
  return useQuery({
    ...fieldVisitsByFieldQueryOptions(fieldId),
    enabled: Boolean(fieldId) && enabled,
  });
}
