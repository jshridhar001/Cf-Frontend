import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { seedContractKeys } from '@/features/seed-contract/api/query-keys';
import { seedRequisitionKeys } from '@/features/seed-requisition/api/query-keys';
import type { SeedRequisitionMessageResponse } from '@/features/seed-requisition/types';
import apiClient, { getApiErrorMessage } from '@/lib/api-client';

export function useDeleteSeedRequisition() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['seed-requisition', 'delete'],
    mutationFn: async (id: string) => {
      const { data } = await apiClient.delete<SeedRequisitionMessageResponse>(
        `/v1/seed-requisitions/${id}`,
      );
      return data;
    },
    retry: false,
    meta: { suppressGlobalError: true },
    onSuccess: async (data) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: seedRequisitionKeys.list() }),
        queryClient.invalidateQueries({ queryKey: seedContractKeys.list() }),
      ]);
      toast.success(data.message || 'Delivery deleted successfully.', {
        position: 'bottom-right',
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete delivery. Please try again.'), {
        position: 'bottom-right',
      });
    },
  });
}
