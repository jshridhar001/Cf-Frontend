import { queryOptions, useQuery } from '@tanstack/react-query';
import { fieldOfficerMonitorKeys } from '@/features/field-officer-monitor/api/query-keys';
import type {
  MonitorRosterOfficer,
  MonitorRosterResponse,
} from '@/features/field-officer-monitor/types';
import apiClient from '@/lib/api-client';

async function fetchRoster(): Promise<MonitorRosterOfficer[]> {
  const { data } = await apiClient.get<MonitorRosterResponse>('/v1/field-officer/monitor/roster');
  return data.data;
}

export function monitorRosterQueryOptions() {
  return queryOptions({
    queryKey: fieldOfficerMonitorKeys.roster(),
    queryFn: fetchRoster,
    staleTime: 1000 * 30,
    retry: false,
  });
}

export function useMonitorRoster(enabled = true) {
  return useQuery({ ...monitorRosterQueryOptions(), enabled });
}
