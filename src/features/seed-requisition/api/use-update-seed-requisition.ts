import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { seedContractKeys } from '@/features/seed-contract/api/query-keys';
import { seedRequisitionKeys } from '@/features/seed-requisition/api/query-keys';
import type {
  SeedRequisition,
  SeedRequisitionResponse,
  UpdateSeedRequisitionBody,
} from '@/features/seed-requisition/types';
import apiClient, { getApiErrorMessage } from '@/lib/api-client';

export function useUpdateSeedRequisition() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['seed-requisition', 'update'],
    mutationFn: async ({
      requisitionId,
      body,
    }: {
      requisitionId: string;
      body: UpdateSeedRequisitionBody;
    }) => {
      const { data } = await apiClient.put<SeedRequisitionResponse>(
        `/v1/seed-requisitions/${requisitionId}`,
        body,
      );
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
      toast.success('Delivery updated successfully', {
        description: farmerName ? `${farmerName} was updated.` : undefined,
        position: 'bottom-right',
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to update delivery. Please try again.'), {
        position: 'bottom-right',
      });
    },
  });
}
