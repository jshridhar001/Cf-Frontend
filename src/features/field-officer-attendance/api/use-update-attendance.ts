import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { attendanceKeys } from '@/features/field-officer-attendance/api/query-keys';
import type {
  AttendanceResponse,
  UpdateAttendanceInput,
} from '@/features/field-officer-attendance/types';
import apiClient, { getApiErrorMessage } from '@/lib/api-client';

export type UpdateAttendanceVariables = {
  id: string;
  input: UpdateAttendanceInput;
};

export function useUpdateAttendance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['field-officer-attendance', 'update'],
    mutationFn: async ({ id, input }: UpdateAttendanceVariables) => {
      const { data } = await apiClient.put<AttendanceResponse>(
        `/v1/field-officer-attendance/${id}`,
        input,
      );
      return data.data;
    },
    retry: false,
    meta: { suppressGlobalError: true },
    onSuccess: async (_data, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: attendanceKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: attendanceKeys.detail(variables.id) }),
      ]);
      toast.success('Attendance updated', {
        description: 'Changes were saved successfully.',
        position: 'bottom-right',
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to update attendance. Please try again.'), {
        position: 'bottom-right',
      });
    },
  });
}
