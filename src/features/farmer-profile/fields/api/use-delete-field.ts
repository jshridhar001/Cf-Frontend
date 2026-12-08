import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { invalidateFieldQueries } from '@/features/farmer-profile/fields/api/invalidate-field-queries';
import type { FieldMessageResponse } from '@/features/farmer-profile/fields/types';
import apiClient, { getApiErrorMessage } from '@/lib/api-client';

export type DeleteFieldVariables = {
  id: string;
  farmerId?: string;
};

export function useDeleteField() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['farmer-fields', 'delete'],
    mutationFn: async ({ id }: DeleteFieldVariables) => {
      const { data } = await apiClient.delete<FieldMessageResponse>(
        `/v1/field-operations/fields/${id}`,
      );
      return data;
    },
    retry: false,
    meta: { suppressGlobalError: true },
    onSuccess: async (data, variables) => {
      await invalidateFieldQueries(queryClient, { farmerId: variables.farmerId });
      toast.success(data.message || 'Field deleted successfully.', {
        position: 'bottom-right',
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete field. Please try again.'), {
        position: 'bottom-right',
      });
    },
  });
}
