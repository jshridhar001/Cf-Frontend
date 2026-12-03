import { createFileRoute } from '@tanstack/react-router';
import { ReportTabContent } from '@/features/field-operations/strip-test/components/report/ReportTabContent';

export const Route = createFileRoute(
  '/_authenticated/field_operations/strip-test-pre-dehaulming/report',
)({
  component: StripTestPreDehaulmingReportPage,
});

function StripTestPreDehaulmingReportPage() {
  return (
    <ReportTabContent description="Review pre-dehaulming strip test figures and export them when you need a report." />
  );
}
