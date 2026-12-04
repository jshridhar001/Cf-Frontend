import { queryOptions, useQuery } from '@tanstack/react-query';
import type {
  FieldVisit,
  FieldVisitsResponse,
} from '@/features/field-operations/field-visit/types';
import apiClient from '@/lib/api-client';
import { fieldVisitKeys } from './query-keys';

async function fetchFieldVisits(): Promise<FieldVisit[]> {
  const { data } = await apiClient.get<FieldVisitsResponse>('/v1/field-operations/field-visits');
  return data.data;
}

export function fieldVisitsQueryOptions() {
  return queryOptions({
    queryKey: fieldVisitKeys.list(),
    queryFn: fetchFieldVisits,
    staleTime: 1000 * 30,
    retry: false,
  });
}

export function useFieldVisits() {
  return useQuery(fieldVisitsQueryOptions());
}
