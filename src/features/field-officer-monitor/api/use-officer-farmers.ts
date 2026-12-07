import { queryOptions, useQuery } from '@tanstack/react-query';
import type {
  OfficerFarmer,
  OfficerFarmersResponse,
} from '@/features/field-officer-dashboard/types';
import { fieldOfficerMonitorKeys } from '@/features/field-officer-monitor/api/query-keys';
import apiClient from '@/lib/api-client';

async function fetchOfficerFarmers(officerId: string): Promise<OfficerFarmer[]> {
  const { data } = await apiClient.get<OfficerFarmersResponse>('/v1/field-officer/farmers', {
    params: { officerId },
  });
  return data.data;
}

export function monitorOfficerFarmersQueryOptions(officerId: string) {
  return queryOptions({
    queryKey: fieldOfficerMonitorKeys.farmers(officerId),
    queryFn: () => fetchOfficerFarmers(officerId),
    staleTime: 1000 * 30,
    retry: false,
    enabled: officerId.length > 0,
  });
}

export function useMonitorOfficerFarmers(officerId: string, enabled = true) {
  return useQuery({ ...monitorOfficerFarmersQueryOptions(officerId), enabled });
}
