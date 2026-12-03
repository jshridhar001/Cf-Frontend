import { createFileRoute } from '@tanstack/react-router';
import { ReportTabContent } from '@/features/field-operations/strip-test/components/report/ReportTabContent';

export const Route = createFileRoute(
  '/_authenticated/field_operations/strip-test-post-dehaulming/report',
)({
  component: StripTestPostDehaulmingReportPage,
});

function StripTestPostDehaulmingReportPage() {
  return (
    <ReportTabContent description="Review post-dehaulming strip test figures and export them when you need a report." />
  );
}
