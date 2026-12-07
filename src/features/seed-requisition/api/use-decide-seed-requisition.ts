import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { seedContractKeys } from '@/features/seed-contract/api/query-keys';
import { seedRequisitionKeys } from '@/features/seed-requisition/api/query-keys';
import type {
  DecideSeedRequisitionBody,
  SeedRequisition,
  SeedRequisitionResponse,
} from '@/features/seed-requisition/types';
import apiClient, { getApiErrorMessage } from '@/lib/api-client';

export function useDecideSeedRequisition() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['seed-requisition', 'decide'],
    mutationFn: async ({
      requisitionId,
      body,
    }: {
      requisitionId: string;
      body: DecideSeedRequisitionBody;
    }) => {
      const { data } = await apiClient.patch<SeedRequisitionResponse>(
        `/v1/seed-requisitions/${requisitionId}/decision`,
        body,
      );
      return data.data;
    },
    retry: false,
    meta: { suppressGlobalError: true },
    onSuccess: async (requisition: SeedRequisition, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: seedRequisitionKeys.list() }),
        queryClient.invalidateQueries({ queryKey: seedContractKeys.list() }),
      ]);
      const farmerName = requisition.contract?.farmer?.name;
      const approved = variables.body.decision === 'APPROVED';
      toast.success(approved ? 'Delivery approved' : 'Delivery rejected', {
        description: farmerName
          ? approved
            ? `${farmerName}'s delivery was approved.`
            : `${farmerName}'s delivery was rejected.`
          : undefined,
        position: 'bottom-right',
      });
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, 'Failed to update delivery decision. Please try again.'),
        {
          position: 'bottom-right',
        },
      );
    },
  });
}
