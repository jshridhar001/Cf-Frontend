import { queryOptions, useQuery } from '@tanstack/react-query';
import type {
  StripTestGroup,
  StripTestGroupsResponse,
} from '@/features/field-operations/strip-test/types';
import apiClient from '@/lib/api-client';
import { stripTestKeys } from './query-keys';

async function fetchStripTestGroups(): Promise<StripTestGroup[]> {
  const { data } = await apiClient.get<StripTestGroupsResponse>(
    '/v1/field-operations/strip-test-groups',
  );
  return data.data;
}

export function stripTestGroupsQueryOptions() {
  return queryOptions({
    queryKey: stripTestKeys.list(),
    queryFn: fetchStripTestGroups,
    staleTime: 1000 * 30,
    retry: false,
  });
}

export function useStripTestGroups() {
  return useQuery(stripTestGroupsQueryOptions());
}
