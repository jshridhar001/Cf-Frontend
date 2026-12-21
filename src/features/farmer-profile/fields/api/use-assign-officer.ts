import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { invalidateFieldQueries } from '@/features/farmer-profile/fields/api/invalidate-field-queries';
import { fieldOfficerMonitorKeys } from '@/features/field-officer-monitor/api/query-keys';
import { taskManagerKeys } from '@/features/task-manager/api/query-keys';
import apiClient, { getApiErrorMessage } from '@/lib/api-client';

type AssignFarmerOfficerResponse = {
  success: boolean;
  data: { reassignedFields: number; reassignedTasks: number };
};

function tasksLabel(count: number) {
  return `${count} open ${count === 1 ? 'task' : 'tasks'}`;
}

export function useAssignFarmerOfficer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['farmers', 'assign-officer'],
    mutationFn: async ({ farmerId, officerId }: { farmerId: string; officerId: string }) => {
      const { data } = await apiClient.patch<AssignFarmerOfficerResponse>(
        `/v1/farmers/${farmerId}/officer`,
        { assignedOfficerId: officerId },
      );
      return { farmerId, ...data.data };
    },
    retry: false,
    meta: { suppressGlobalError: true },
    onSuccess: async (result) => {
      await Promise.all([
        invalidateFieldQueries(queryClient, { farmerId: result.farmerId }),
        queryClient.invalidateQueries({ queryKey: taskManagerKeys.all }),
        queryClient.invalidateQueries({ queryKey: fieldOfficerMonitorKeys.all }),
      ]);
      toast.success('Field officer assigned', {
        description: `${result.reassignedFields} ${result.reassignedFields === 1 ? 'field' : 'fields'} and ${tasksLabel(result.reassignedTasks)} reassigned.`,
        position: 'bottom-right',
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to assign the field officer.'), {
        position: 'bottom-right',
      });
    },
  });
}
