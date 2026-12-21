import { createFileRoute } from '@tanstack/react-router';
import { taskScheduleQueryOptions } from '@/features/master/api/use-task-schedule';
import { TaskScheduleTabContent } from '@/features/master/components/task-schedule/TaskScheduleTabContent';

export const Route = createFileRoute('/_authenticated/master/task-schedule')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(taskScheduleQueryOptions());
  },
  component: TaskScheduleTabContent,
});
