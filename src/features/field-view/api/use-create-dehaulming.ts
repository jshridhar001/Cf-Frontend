import { useMutation, useQueryClient } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import { toast } from 'sonner';
import { invalidateDehaulmingQueries } from '@/features/field-view/api/invalidate-dehaulming-queries';
import type {
  CreateDehaulmingInput,
  DehaulmingResponse,
} from '@/features/field-view/types/dehaulming';
import apiClient, { getApiErrorMessage } from '@/lib/api-client';

export function useCreateDehaulming() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['dehaulmings', 'create'],
    mutationFn: async (body: CreateDehaulmingInput) => {
      const { data } = await apiClient.post<DehaulmingResponse>(
        '/v1/field-operations/dehaulmings',
        body,
      );
      return data.data;
    },
    retry: false,
    meta: { suppressGlobalError: true },
    onSuccess: async (dehaulming) => {
      await invalidateDehaulmingQueries(queryClient);
      toast.success('Dehaulming added', {
        description: `Earliest harvest: ${format(parseISO(dehaulming.earliestHarvestDate), 'd MMM yyyy')} (${dehaulming.curingDays} days curing).`,
        position: 'bottom-right',
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to add dehaulming. Please try again.'), {
        position: 'bottom-right',
      });
    },
  });
}
