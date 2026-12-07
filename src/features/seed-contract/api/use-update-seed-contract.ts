import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { seedContractKeys } from '@/features/seed-contract/api/query-keys';
import type {
  SeedContract,
  SeedContractResponse,
  UpdateSeedContractBody,
} from '@/features/seed-contract/types';
import apiClient, { getApiErrorMessage } from '@/lib/api-client';

export function useUpdateSeedContract() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['seed-contract', 'update'],
    mutationFn: async ({
      contractId,
      body,
    }: {
      contractId: string;
      body: UpdateSeedContractBody;
    }) => {
      const { data } = await apiClient.put<SeedContractResponse>(
        `/v1/seed-contracts/${contractId}`,
        body,
      );
      return data.data;
    },
    retry: false,
    meta: { suppressGlobalError: true },
    onSuccess: async (contract: SeedContract) => {
      await queryClient.invalidateQueries({ queryKey: seedContractKeys.list() });
      toast.success('Seed contract updated successfully', {
        description: contract.farmer?.name ? `${contract.farmer.name} was updated.` : undefined,
        position: 'bottom-right',
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to update seed contract. Please try again.'), {
        position: 'bottom-right',
      });
    },
  });
}
