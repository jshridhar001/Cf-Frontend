import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { attendanceKeys } from '@/features/field-officer-attendance/api/query-keys';
import apiClient, { getApiErrorMessage } from '@/lib/api-client';

export function useDeleteAttendance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['field-officer-attendance', 'delete'],
    mutationFn: async (id: string) => {
      await apiClient.delete(`/v1/field-officer-attendance/${id}`);
      return id;
    },
    retry: false,
    meta: { suppressGlobalError: true },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: attendanceKeys.lists() });
      toast.success('Attendance deleted', {
        description: 'The attendance record was removed.',
        position: 'bottom-right',
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete attendance. Please try again.'), {
        position: 'bottom-right',
      });
    },
  });
}
