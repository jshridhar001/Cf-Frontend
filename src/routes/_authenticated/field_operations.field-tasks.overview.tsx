import { createFileRoute } from '@tanstack/react-router';
import { OverviewTabContent } from '@/features/field-operations/field-task/components/overview/OverviewTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/field-tasks/overview')({
  component: FieldTaskOverviewPage,
});

function FieldTaskOverviewPage() {
  return <OverviewTabContent />;
}
