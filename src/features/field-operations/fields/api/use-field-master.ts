import { queryOptions, useQuery } from '@tanstack/react-query';
import type { FieldMaster, FieldMasterResponse } from '@/features/field-operations/fields/types';
import apiClient from '@/lib/api-client';
import { fieldMasterKeys } from './query-keys';

async function fetchFieldMaster(): Promise<FieldMaster[]> {
  const { data } = await apiClient.get<FieldMasterResponse>(
    '/v1/field-operations/fields/field-master',
  );
  return data.data;
}

export function fieldMasterQueryOptions() {
  return queryOptions({
    queryKey: fieldMasterKeys.list(),
    queryFn: fetchFieldMaster,
    staleTime: 1000 * 30,
    retry: false,
  });
}

export function useFieldMaster() {
  return useQuery(fieldMasterQueryOptions());
}
