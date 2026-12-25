import { createFileRoute } from '@tanstack/react-router';
import { stripTestGroupsQueryOptions } from '@/features/field-operations/strip-test/api/use-strip-test-groups';
import { OverviewTabContent } from '@/features/field-operations/strip-test/components/overview/OverviewTabContent';

export const Route = createFileRoute(
  '/_authenticated/field_operations/strip-test-pre-dehaulming/overview',
)({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(stripTestGroupsQueryOptions());
  },
  component: StripTestPreDehaulmingOverviewPage,
});

function StripTestPreDehaulmingOverviewPage() {
  return (
    <OverviewTabContent
      type="PRE_DEHAULMING"
      description="See a summary of pre-dehaulming strip tests and tuber checks."
    />
  );
}
