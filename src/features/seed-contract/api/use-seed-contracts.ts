import { queryOptions, useQuery } from '@tanstack/react-query';
import type { SeedContract, SeedContractsResponse } from '@/features/seed-contract/types';
import apiClient from '@/lib/api-client';
import { seedContractKeys } from './query-keys';

async function fetchSeedContracts(): Promise<SeedContract[]> {
  const { data } = await apiClient.get<SeedContractsResponse>('/v1/seed-contracts');
  return data.data;
}

export function seedContractsQueryOptions() {
  return queryOptions({
    queryKey: seedContractKeys.list(),
    queryFn: fetchSeedContracts,
    staleTime: 1000 * 30,
    retry: false,
  });
}

export function useSeedContracts() {
  return useQuery(seedContractsQueryOptions());
}
