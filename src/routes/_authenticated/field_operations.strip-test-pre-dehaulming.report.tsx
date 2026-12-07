import { createFileRoute } from '@tanstack/react-router';
import { stripTestGroupsQueryOptions } from '@/features/field-operations/strip-test/api/use-strip-test-groups';
import { ReportTabContent } from '@/features/field-operations/strip-test/components/report/ReportTabContent';

export const Route = createFileRoute(
  '/_authenticated/field_operations/strip-test-pre-dehaulming/report',
)({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(stripTestGroupsQueryOptions());
  },
  component: StripTestPreDehaulmingReportPage,
});

function StripTestPreDehaulmingReportPage() {
  return (
    <ReportTabContent
      type="PRE_DEHAULMING"
      description="Build a read-only view with filters and grouping for pre-dehaulming strip tests."
    />
  );
}
