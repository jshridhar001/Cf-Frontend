import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { invalidateDehaulmingQueries } from '@/features/field-view/api/invalidate-dehaulming-queries';
import type { DehaulmingMessageResponse } from '@/features/field-view/types/dehaulming';
import apiClient, { getApiErrorMessage } from '@/lib/api-client';

export function useDeleteDehaulming() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['dehaulmings', 'delete'],
    mutationFn: async ({ id }: { id: string; fieldId: string }) => {
      const { data } = await apiClient.delete<DehaulmingMessageResponse>(
        `/v1/field-operations/dehaulmings/${id}`,
      );
      return data;
    },
    retry: false,
    meta: { suppressGlobalError: true },
    onSuccess: async (data) => {
      await invalidateDehaulmingQueries(queryClient);
      toast.success(data.message || 'Dehaulming deleted successfully.', {
        position: 'bottom-right',
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete dehaulming. Please try again.'), {
        position: 'bottom-right',
      });
    },
  });
}
