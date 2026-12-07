import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { seedContractKeys } from '@/features/seed-contract/api/query-keys';
import { seedRequisitionKeys } from '@/features/seed-requisition/api/query-keys';
import type {
  CreateSeedRequisitionBody,
  SeedRequisition,
  SeedRequisitionResponse,
} from '@/features/seed-requisition/types';
import apiClient, { getApiErrorMessage } from '@/lib/api-client';

export function useCreateSeedRequisition() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['seed-requisition', 'create'],
    mutationFn: async (body: CreateSeedRequisitionBody) => {
      const { data } = await apiClient.post<SeedRequisitionResponse>('/v1/seed-requisitions', body);
      return data.data;
    },
    retry: false,
    meta: { suppressGlobalError: true },
    onSuccess: async (requisition: SeedRequisition) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: seedRequisitionKeys.list() }),
        queryClient.invalidateQueries({ queryKey: seedContractKeys.list() }),
      ]);
      const farmerName = requisition.contract?.farmer?.name;
      toast.success('Delivery scheduled successfully', {
        description: farmerName ? `Added for ${farmerName}.` : undefined,
        position: 'bottom-right',
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to schedule delivery. Please try again.'), {
        position: 'bottom-right',
      });
    },
  });
}
