import { queryOptions, useQuery } from '@tanstack/react-query';
import type {
  ColdStorageGatePass,
  ColdStorageGatePassesResponse,
} from '@/features/cold-storage/types';
import apiClient from '@/lib/api-client';
import { coldStorageKeys } from './query-keys';

async function fetchColdStorageGatePasses(): Promise<ColdStorageGatePass[]> {
  const { data } = await apiClient.get<ColdStorageGatePassesResponse>(
    '/v1/cold-storage-gate-passes',
  );
  return data.data;
}

export function coldStorageGatePassesQueryOptions() {
  return queryOptions({
    queryKey: coldStorageKeys.gatePasses(),
    queryFn: fetchColdStorageGatePasses,
    staleTime: 1000 * 30,
    retry: false,
  });
}

export function useColdStorageGatePasses() {
  return useQuery(coldStorageGatePassesQueryOptions());
}
