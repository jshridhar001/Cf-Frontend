import { useMutation, useQueryClient } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import { toast } from 'sonner';
import { invalidateDehaulmingQueries } from '@/features/field-view/api/invalidate-dehaulming-queries';
import type {
  DehaulmingResponse,
  UpdateDehaulmingInput,
} from '@/features/field-view/types/dehaulming';
import apiClient, { getApiErrorMessage } from '@/lib/api-client';

export function useUpdateDehaulming() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['dehaulmings', 'update'],
    mutationFn: async ({ id, ...body }: UpdateDehaulmingInput) => {
      const { data } = await apiClient.put<DehaulmingResponse>(
        `/v1/field-operations/dehaulmings/${id}`,
        body,
      );
      return data.data;
    },
    retry: false,
    meta: { suppressGlobalError: true },
    onSuccess: async (dehaulming) => {
      await invalidateDehaulmingQueries(queryClient);
      toast.success('Dehaulming updated', {
        description: `Earliest harvest: ${format(parseISO(dehaulming.earliestHarvestDate), 'd MMM yyyy')} (${dehaulming.curingDays} days curing).`,
        position: 'bottom-right',
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to update dehaulming. Please try again.'), {
        position: 'bottom-right',
      });
    },
  });
}
