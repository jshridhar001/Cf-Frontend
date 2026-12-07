import { queryOptions, useQuery } from '@tanstack/react-query';
import { fieldOfficerMonitorKeys } from '@/features/field-officer-monitor/api/query-keys';
import type {
  MonitorOfficerProfile,
  MonitorOfficerResponse,
} from '@/features/field-officer-monitor/types';
import apiClient from '@/lib/api-client';

async function fetchMonitorOfficer(officerId: string): Promise<MonitorOfficerProfile> {
  const { data } = await apiClient.get<MonitorOfficerResponse>(
    `/v1/field-officer/monitor/officers/${encodeURIComponent(officerId)}`,
  );
  return data.data;
}

export function monitorOfficerQueryOptions(officerId: string) {
  return queryOptions({
    queryKey: fieldOfficerMonitorKeys.officer(officerId),
    queryFn: () => fetchMonitorOfficer(officerId),
    staleTime: 1000 * 60,
    retry: false,
    enabled: officerId.length > 0,
  });
}

export function useMonitorOfficer(officerId: string, enabled = true) {
  return useQuery({ ...monitorOfficerQueryOptions(officerId), enabled });
}
