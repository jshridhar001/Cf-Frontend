import { queryOptions, useQuery } from '@tanstack/react-query';
import type { FieldTask, FieldTasksResponse } from '@/features/field-operations/field-task/types';
import { taskManagerKeys } from '@/features/task-manager/api/query-keys';
import apiClient from '@/lib/api-client';

const BASE_PATH = '/v1/field-operations/field-tasks';
const STALE_TIME_MS = 1000 * 30;

async function fetchTasks(path: string): Promise<FieldTask[]> {
  const { data } = await apiClient.get<FieldTasksResponse>(path);
  return data.data;
}

export function allFieldTasksQueryOptions() {
  return queryOptions({
    queryKey: taskManagerKeys.list(),
    queryFn: () => fetchTasks(BASE_PATH),
    staleTime: STALE_TIME_MS,
    retry: false,
  });
}

export function myFieldTasksQueryOptions() {
  return queryOptions({
    queryKey: taskManagerKeys.mine(),
    queryFn: () => fetchTasks(`${BASE_PATH}/me`),
    staleTime: STALE_TIME_MS,
    retry: false,
  });
}

export function officerFieldTasksQueryOptions(officerId: string) {
  return queryOptions({
    queryKey: taskManagerKeys.officer(officerId),
    queryFn: () => fetchTasks(`${BASE_PATH}/officers/${encodeURIComponent(officerId)}`),
    staleTime: STALE_TIME_MS,
    retry: false,
    enabled: officerId.length > 0,
  });
}

/** One officer's tasks. Uses `/me` when the officer is the signed-in user. */
export function officerTasksQueryOptions(officerId: string, isMine: boolean) {
  return queryOptions({
    queryKey: isMine ? taskManagerKeys.mine() : taskManagerKeys.officer(officerId),
    queryFn: () =>
      fetchTasks(
        isMine ? `${BASE_PATH}/me` : `${BASE_PATH}/officers/${encodeURIComponent(officerId)}`,
      ),
    staleTime: STALE_TIME_MS,
    retry: false,
    enabled: officerId.length > 0,
  });
}

export function useOfficerTasks(officerId: string, isMine: boolean) {
  return useQuery(officerTasksQueryOptions(officerId, isMine));
}

export function useAllFieldTasks() {
  return useQuery(allFieldTasksQueryOptions());
}

export function useMyFieldTasks() {
  return useQuery(myFieldTasksQueryOptions());
}

export function useOfficerFieldTasks(officerId: string) {
  return useQuery(officerFieldTasksQueryOptions(officerId));
}
