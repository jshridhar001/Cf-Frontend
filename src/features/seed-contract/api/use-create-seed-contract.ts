import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { seedContractKeys } from '@/features/seed-contract/api/query-keys';
import type {
  CreateSeedContractBody,
  SeedContract,
  SeedContractResponse,
} from '@/features/seed-contract/types';
import apiClient, { getApiErrorMessage } from '@/lib/api-client';

export function useCreateSeedContract() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['seed-contract', 'create'],
    mutationFn: async (body: CreateSeedContractBody) => {
      const { data } = await apiClient.post<SeedContractResponse>('/v1/seed-contracts', body);
      return data.data;
    },
    retry: false,
    meta: { suppressGlobalError: true },
    onSuccess: async (contract: SeedContract) => {
      await queryClient.invalidateQueries({ queryKey: seedContractKeys.list() });
      toast.success('Seed contract created successfully', {
        description: contract.farmer?.name ? `${contract.farmer.name} was added.` : undefined,
        position: 'bottom-right',
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to create seed contract. Please try again.'), {
        position: 'bottom-right',
      });
    },
  });
}
