import { queryOptions, useQuery } from '@tanstack/react-query';
import { fieldOfficerDashboardKeys } from '@/features/field-officer-dashboard/api/query-keys';
import type {
  OfficerFarmer,
  OfficerFarmersResponse,
} from '@/features/field-officer-dashboard/types';
import apiClient from '@/lib/api-client';

async function fetchOfficerFarmers(): Promise<OfficerFarmer[]> {
  const { data } = await apiClient.get<OfficerFarmersResponse>('/v1/field-officer/farmers');
  return data.data;
}

export function officerFarmersQueryOptions() {
  return queryOptions({
    queryKey: fieldOfficerDashboardKeys.farmers(),
    queryFn: fetchOfficerFarmers,
    staleTime: 1000 * 30,
    retry: false,
  });
}

export function useOfficerFarmers() {
  return useQuery(officerFarmersQueryOptions());
}
