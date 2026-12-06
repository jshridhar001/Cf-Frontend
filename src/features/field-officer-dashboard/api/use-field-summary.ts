import { queryOptions, useQuery } from '@tanstack/react-query';
import { fieldOfficerDashboardKeys } from '@/features/field-officer-dashboard/api/query-keys';
import type { FieldSummary, FieldSummaryResponse } from '@/features/field-officer-dashboard/types';
import apiClient from '@/lib/api-client';

async function fetchFieldSummary(): Promise<FieldSummary> {
  const { data } = await apiClient.get<FieldSummaryResponse>('/v1/field-officer/field-summary');
  return data.data;
}

export function fieldSummaryQueryOptions() {
  return queryOptions({
    queryKey: fieldOfficerDashboardKeys.summary(),
    queryFn: fetchFieldSummary,
    staleTime: 1000 * 30,
    retry: false,
  });
}

export function useFieldSummary() {
  return useQuery(fieldSummaryQueryOptions());
}
