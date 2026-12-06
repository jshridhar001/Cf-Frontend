import { useQuery } from '@tanstack/react-query';
import { stripTestGroupKeys } from '@/features/field-view/api/query-keys';
import type { StripTestGroupsResponse } from '@/features/field-view/types/strip-test';
import apiClient from '@/lib/api-client';

export function useFieldStripTestGroups(fieldId: string) {
  return useQuery({
    queryKey: stripTestGroupKeys.list(fieldId),
    queryFn: async () => {
      const { data } = await apiClient.get<StripTestGroupsResponse>('/v1/field-operations/strip-test-groups', {
        params: { fieldId },
      });
      return data.data;
    },
    enabled: Boolean(fieldId),
    retry: false,
  });
}
