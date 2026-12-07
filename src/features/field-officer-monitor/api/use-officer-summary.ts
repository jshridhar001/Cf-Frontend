import { queryOptions, useQuery } from '@tanstack/react-query';
import type { FieldSummary, FieldSummaryResponse } from '@/features/field-officer-dashboard/types';
import { fieldOfficerMonitorKeys } from '@/features/field-officer-monitor/api/query-keys';
import apiClient from '@/lib/api-client';

async function fetchOfficerSummary(officerId: string): Promise<FieldSummary> {
  const { data } = await apiClient.get<FieldSummaryResponse>('/v1/field-officer/field-summary', {
    params: { officerId },
  });
  return data.data;
}

export function monitorOfficerSummaryQueryOptions(officerId: string) {
  return queryOptions({
    queryKey: fieldOfficerMonitorKeys.summary(officerId),
    queryFn: () => fetchOfficerSummary(officerId),
    staleTime: 1000 * 30,
    retry: false,
    enabled: officerId.length > 0,
  });
}

export function useMonitorOfficerSummary(officerId: string, enabled = true) {
  return useQuery({ ...monitorOfficerSummaryQueryOptions(officerId), enabled });
}
