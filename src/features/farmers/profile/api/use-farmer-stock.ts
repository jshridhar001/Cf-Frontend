import { queryOptions, useQueries } from '@tanstack/react-query';
import { farmerStockKeys } from '@/features/farmers/profile/api/query-keys';
import type { FarmerStockResponse, FarmerStockRow } from '@/features/farmers/profile/types';
import apiClient from '@/lib/api-client';

async function fetchFarmerStock(farmerId: string): Promise<FarmerStockRow[]> {
  const { data } = await apiClient.get<FarmerStockResponse>(`/v1/farmers/${farmerId}/stock`);
  return data.data;
}

function farmerStockQueryOptions(farmerId: string) {
  return queryOptions({
    queryKey: farmerStockKeys.byFarmer(farmerId),
    queryFn: () => fetchFarmerStock(farmerId),
    staleTime: 1000 * 30,
    retry: false,
  });
}

/** Stock rows for one farmer, or every member of a family, merged into one list. */
export function useProfileStock(farmerIds: readonly string[]) {
  return useQueries({
    queries: farmerIds.map((id) => farmerStockQueryOptions(id)),
    combine: (results) => ({
      data: results.flatMap((result) => result.data ?? []),
      isPending: results.length > 0 && results.some((result) => result.isPending),
      isError: results.some((result) => result.isError),
      error: results.find((result) => result.error)?.error ?? null,
    }),
  });
}
