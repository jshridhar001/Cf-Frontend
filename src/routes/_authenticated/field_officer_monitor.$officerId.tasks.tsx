import { createFileRoute } from '@tanstack/react-router';
import { TasksTab } from '@/features/field-officer-monitor/components/tasks-tab';

export const Route = createFileRoute('/_authenticated/field_officer_monitor/$officerId/tasks')({
  component: TasksRoute,
});

function TasksRoute() {
  const { officerId } = Route.useParams();
  return <TasksTab officerId={officerId} />;
}
