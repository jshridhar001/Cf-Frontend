import { createFileRoute } from '@tanstack/react-router';
import { fieldTasksQueryOptions } from '@/features/field-operations/field-task/api/use-field-tasks';
import { ReportTabContent } from '@/features/field-operations/field-task/components/report/ReportTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/field-tasks/report')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(fieldTasksQueryOptions());
  },
  component: FieldTasksReportPage,
});

function FieldTasksReportPage() {
  return <ReportTabContent />;
}
