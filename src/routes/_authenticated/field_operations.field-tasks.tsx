import { createFileRoute, redirect } from '@tanstack/react-router';
import { FieldTaskPage } from '@/features/field-operations/field-task/components/field-task-page';

export const Route = createFileRoute('/_authenticated/field_operations/field-tasks')({
  beforeLoad: ({ location }) => {
    if (
      location.pathname === '/field_operations/field-tasks' ||
      location.pathname === '/field_operations/field-tasks/'
    ) {
      throw redirect({ to: '/field_operations/field-tasks/overview' });
    }
  },
  component: FieldTaskPage,
});
