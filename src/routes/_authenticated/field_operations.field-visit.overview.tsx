import { createFileRoute } from '@tanstack/react-router';
import { OverviewTabContent } from '@/features/field-operations/field-visit/components/overview/OverviewTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/field-visit/overview')({
  component: FieldVisitOverviewPage,
});

function FieldVisitOverviewPage() {
  return <OverviewTabContent />;
}
