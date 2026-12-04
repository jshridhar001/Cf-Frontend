import { queryOptions, useQuery } from '@tanstack/react-query';
import { familyProfileKeys } from '@/features/family-profile/api/query-keys';
import type { ApiFamilyProfile, FamilyProfileResponse } from '@/features/family-profile/types';
import apiClient from '@/lib/api-client';

async function fetchFamilyProfile(familyId: string): Promise<ApiFamilyProfile> {
  const { data } = await apiClient.get<FamilyProfileResponse>(
    `/v1/farmers/family/${encodeURIComponent(familyId)}`,
  );
  return data.data;
}

export function familyProfileQueryOptions(familyId: string) {
  return queryOptions({
    queryKey: familyProfileKeys.detail(familyId),
    queryFn: () => fetchFamilyProfile(familyId),
    staleTime: 1000 * 30,
    retry: false,
    enabled: familyId.length > 0,
  });
}

export function useFamilyProfile(familyId: string) {
  return useQuery(familyProfileQueryOptions(familyId));
}
