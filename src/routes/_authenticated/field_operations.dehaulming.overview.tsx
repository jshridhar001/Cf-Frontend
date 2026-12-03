import { createFileRoute } from '@tanstack/react-router';
import { OverviewTabContent } from '@/features/field-operations/dehaulming/components/overview/OverviewTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/dehaulming/overview')({
  component: DehaulmingOverviewPage,
});

function DehaulmingOverviewPage() {
  return <OverviewTabContent />;
}
