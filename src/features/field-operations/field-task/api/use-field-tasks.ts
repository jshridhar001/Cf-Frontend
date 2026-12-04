import { queryOptions, useQuery } from '@tanstack/react-query';
import type { FieldTask, FieldTasksResponse } from '@/features/field-operations/field-task/types';
import apiClient from '@/lib/api-client';
import { fieldTaskKeys } from './query-keys';

async function fetchFieldTasks(): Promise<FieldTask[]> {
  const { data } = await apiClient.get<FieldTasksResponse>('/v1/field-operations/field-tasks');
  return data.data;
}

export function fieldTasksQueryOptions() {
  return queryOptions({
    queryKey: fieldTaskKeys.list(),
    queryFn: fetchFieldTasks,
    staleTime: 1000 * 30,
    retry: false,
  });
}

export function useFieldTasks() {
  return useQuery(fieldTasksQueryOptions());
}
