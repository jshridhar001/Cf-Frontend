import { createFileRoute } from '@tanstack/react-router';
import { OverviewTabContent } from '@/features/field-operations/rouging/components/overview/OverviewTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/rouging/overview')({
  component: RougingOverviewPage,
});

function RougingOverviewPage() {
  return <OverviewTabContent />;
}
