import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { masterKeys } from '@/features/master/api/query-keys';
import { taskManagerKeys } from '@/features/task-manager/api/query-keys';
import apiClient, { getApiErrorMessage } from '@/lib/api-client';

export type TaskScheduleSetting = {
  key: string;
  label: string;
  days: number;
  defaultDays: number;
};

type TaskScheduleResponse = { success: true; data: TaskScheduleSetting[] };

const BASE_PATH = '/v1/masters/task-schedule';

export function taskScheduleQueryOptions() {
  return queryOptions({
    queryKey: masterKeys.taskSchedule(),
    queryFn: async () => {
      const { data } = await apiClient.get<TaskScheduleResponse>(BASE_PATH);
      return data.data;
    },
    staleTime: 1000 * 30,
    retry: false,
  });
}

export function useTaskSchedule() {
  return useQuery(taskScheduleQueryOptions());
}

export function useUpdateTaskSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['master', 'task-schedule', 'update'],
    mutationFn: async (values: Array<{ key: string; days: number }>) => {
      const { data } = await apiClient.put<TaskScheduleResponse>(BASE_PATH, { values });
      return data.data;
    },
    retry: false,
    meta: { suppressGlobalError: true },
    onSuccess: (settings) => {
      queryClient.setQueryData(masterKeys.taskSchedule(), settings);
      toast.success('Task schedule saved', {
        description: 'New plantations use these offsets.',
        position: 'bottom-right',
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to save the task schedule.'), {
        position: 'bottom-right',
      });
    },
  });
}

export function useApplyTaskSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['master', 'task-schedule', 'apply'],
    mutationFn: async () => {
      const { data } = await apiClient.post<{ success: true; data: { plantations: number } }>(
        `${BASE_PATH}/apply`,
      );
      return data.data;
    },
    retry: false,
    meta: { suppressGlobalError: true },
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: taskManagerKeys.all });
      toast.success('Open tasks rescheduled', {
        description: `${result.plantations} ${result.plantations === 1 ? 'plantation' : 'plantations'} updated.`,
        position: 'bottom-right',
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to reschedule open tasks.'), {
        position: 'bottom-right',
      });
    },
  });
}
