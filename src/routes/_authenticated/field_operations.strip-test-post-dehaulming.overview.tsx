import { createFileRoute } from '@tanstack/react-router';
import { OverviewTabContent } from '@/features/field-operations/strip-test/components/overview/OverviewTabContent';

export const Route = createFileRoute(
  '/_authenticated/field_operations/strip-test-post-dehaulming/overview',
)({
  component: StripTestPostDehaulmingOverviewPage,
});

function StripTestPostDehaulmingOverviewPage() {
  return (
    <OverviewTabContent description="See a summary of post-dehaulming strip tests and tuber checks." />
  );
}
