import { createFileRoute } from '@tanstack/react-router';
import { OverviewTabContent } from '@/features/field-operations/strip-test/components/overview/OverviewTabContent';

export const Route = createFileRoute(
  '/_authenticated/field_operations/strip-test-pre-dehaulming/overview',
)({
  component: StripTestPreDehaulmingOverviewPage,
});

function StripTestPreDehaulmingOverviewPage() {
  return (
    <OverviewTabContent description="See a summary of pre-dehaulming strip tests and tuber checks." />
  );
}
