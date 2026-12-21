import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { fieldOfficerMonitorKeys } from '@/features/field-officer-monitor/api/query-keys';
import type { FieldTask } from '@/features/field-operations/field-task/types';
import { taskManagerKeys } from '@/features/task-manager/api/query-keys';
import apiClient, { getApiErrorMessage } from '@/lib/api-client';

export type UpdateFieldTaskInput = {
  id: string;
  dueDate?: string;
  assignedOfficerId?: string;
};

export function useUpdateFieldTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['field-tasks', 'update'],
    mutationFn: async ({ id, ...body }: UpdateFieldTaskInput) => {
      const { data } = await apiClient.patch<{ success: true; data: FieldTask }>(
        `/v1/field-operations/field-tasks/${id}`,
        body,
      );
      return data.data;
    },
    retry: false,
    meta: { suppressGlobalError: true },
    onSuccess: async (task) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: taskManagerKeys.all }),
        queryClient.invalidateQueries({ queryKey: fieldOfficerMonitorKeys.all }),
      ]);
      toast.success('Task updated', {
        description: `${task.name} · ${task.field.name}`,
        position: 'bottom-right',
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to update the task.'), {
        position: 'bottom-right',
      });
    },
  });
}
