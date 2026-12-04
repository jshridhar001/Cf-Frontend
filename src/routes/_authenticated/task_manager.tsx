import { createFileRoute, redirect } from '@tanstack/react-router';
import { isFieldOfficerRole } from '@/features/auth/lib/authorization';
import { allFieldTasksQueryOptions } from '@/features/task-manager/api/use-field-tasks';
import { TaskManagerPage } from '@/features/task-manager/components/task-manager-page';

export const Route = createFileRoute('/_authenticated/task_manager')({
  beforeLoad: ({ context }) => {
    const user = context.me?.user;
    if (isFieldOfficerRole(user?.role) && user?.id) {
      throw redirect({
        to: '/task_manager/officers/$officerId',
        params: { officerId: user.id },
      });
    }
  },
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(allFieldTasksQueryOptions());
  },
  component: TaskManagerPage,
});
