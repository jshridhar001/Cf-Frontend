import { createFileRoute } from '@tanstack/react-router';
import { ReportTabContent } from '@/features/field-operations/field-visit/components/report/ReportTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/field-visit/report')({
  component: FieldVisitReportPage,
});

function FieldVisitReportPage() {
  return <ReportTabContent />;
}
