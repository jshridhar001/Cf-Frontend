import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { attendanceKeys } from '@/features/field-officer-attendance/api/query-keys';
import type {
  AttendanceResponse,
  CreateAttendanceInput,
} from '@/features/field-officer-attendance/types';
import apiClient, { getApiErrorMessage } from '@/lib/api-client';

export function useCreateAttendance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['field-officer-attendance', 'create'],
    mutationFn: async (input: CreateAttendanceInput) => {
      const { data } = await apiClient.post<AttendanceResponse>(
        '/v1/field-officer-attendance',
        input,
      );
      return data.data;
    },
    retry: false,
    meta: { suppressGlobalError: true },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: attendanceKeys.lists() });
      toast.success('Attendance logged', {
        description: 'The attendance record was saved.',
        position: 'bottom-right',
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to log attendance. Please try again.'), {
        position: 'bottom-right',
      });
    },
  });
}
