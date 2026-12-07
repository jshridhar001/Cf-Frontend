import { createFileRoute } from '@tanstack/react-router';
import { stripTestGroupsQueryOptions } from '@/features/field-operations/strip-test/api/use-strip-test-groups';
import { ReportTabContent } from '@/features/field-operations/strip-test/components/report/ReportTabContent';

export const Route = createFileRoute(
  '/_authenticated/field_operations/strip-test-post-dehaulming/report',
)({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(stripTestGroupsQueryOptions());
  },
  component: StripTestPostDehaulmingReportPage,
});

function StripTestPostDehaulmingReportPage() {
  return (
    <ReportTabContent
      type="POST_DEHAULMING"
      description="Build a read-only view with filters and grouping for post-dehaulming strip tests."
    />
  );
}
