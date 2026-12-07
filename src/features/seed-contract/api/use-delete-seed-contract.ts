import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { seedContractKeys } from '@/features/seed-contract/api/query-keys';
import type { SeedContractMessageResponse } from '@/features/seed-contract/types';
import apiClient, { getApiErrorMessage } from '@/lib/api-client';

export function useDeleteSeedContract() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['seed-contract', 'delete'],
    mutationFn: async (id: string) => {
      const { data } = await apiClient.delete<SeedContractMessageResponse>(
        `/v1/seed-contracts/${id}`,
      );
      return data;
    },
    retry: false,
    meta: { suppressGlobalError: true },
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: seedContractKeys.list() });
      toast.success(data.message || 'Seed contract deleted successfully.', {
        position: 'bottom-right',
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete seed contract. Please try again.'), {
        position: 'bottom-right',
      });
    },
  });
}
