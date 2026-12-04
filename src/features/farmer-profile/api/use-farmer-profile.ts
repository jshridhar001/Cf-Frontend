import { queryOptions, useQuery } from '@tanstack/react-query';
import { farmerProfileKeys } from '@/features/farmer-profile/api/query-keys';
import type { ApiFarmerProfile, FarmerProfileResponse } from '@/features/farmer-profile/types';
import apiClient from '@/lib/api-client';

async function fetchFarmerProfile(farmerId: string): Promise<ApiFarmerProfile> {
  const { data } = await apiClient.get<FarmerProfileResponse>(
    `/v1/farmers/${encodeURIComponent(farmerId)}`,
  );
  return data.data;
}

export function farmerProfileQueryOptions(farmerId: string) {
  return queryOptions({
    queryKey: farmerProfileKeys.detail(farmerId),
    queryFn: () => fetchFarmerProfile(farmerId),
    staleTime: 1000 * 30,
    retry: false,
    enabled: farmerId.length > 0,
  });
}

export function useFarmerProfile(farmerId: string) {
  return useQuery(farmerProfileQueryOptions(farmerId));
}
