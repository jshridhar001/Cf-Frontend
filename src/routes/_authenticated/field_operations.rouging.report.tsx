import { createFileRoute } from '@tanstack/react-router';
import { ReportTabContent } from '@/features/field-operations/rouging/components/report/ReportTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/rouging/report')({
  component: RougingReportPage,
});

function RougingReportPage() {
  return <ReportTabContent />;
}
