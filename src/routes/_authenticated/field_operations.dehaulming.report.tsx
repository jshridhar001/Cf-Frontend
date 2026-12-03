import { createFileRoute } from '@tanstack/react-router';
import { ReportTabContent } from '@/features/field-operations/dehaulming/components/report/ReportTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/dehaulming/report')({
  component: DehaulmingReportPage,
});

function DehaulmingReportPage() {
  return <ReportTabContent />;
}
