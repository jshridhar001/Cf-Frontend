import { queryOptions, useQuery } from '@tanstack/react-query';
import { stripTestGroupKeys } from '@/features/field-view/api/query-keys';
import type {
  StripTestGroup,
  StripTestGroupsResponse,
} from '@/features/field-view/types/strip-test';
import apiClient from '@/lib/api-client';

async function fetchFieldStripTestGroups(fieldId: string): Promise<StripTestGroup[]> {
  const { data } = await apiClient.get<StripTestGroupsResponse>(
    '/v1/field-operations/strip-test-groups',
    {
      params: { fieldId },
    },
  );
  return data.data;
}

export function fieldStripTestGroupsQueryOptions(fieldId: string) {
  return queryOptions({
    queryKey: stripTestGroupKeys.list(fieldId),
    queryFn: () => fetchFieldStripTestGroups(fieldId),
    enabled: Boolean(fieldId),
    retry: false,
  });
}

export function useFieldStripTestGroups(fieldId: string) {
  return useQuery(fieldStripTestGroupsQueryOptions(fieldId));
}
