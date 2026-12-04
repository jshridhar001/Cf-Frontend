import { createFileRoute } from '@tanstack/react-router';
import { ReportTabContent } from '@/features/field-operations/field-task/components/report/ReportTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/field-tasks/report')({
  component: FieldTaskReportPage,
});

function FieldTaskReportPage() {
  return <ReportTabContent />;
}
