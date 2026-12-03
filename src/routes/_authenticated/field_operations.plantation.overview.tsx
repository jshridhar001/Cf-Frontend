import { createFileRoute } from '@tanstack/react-router';
import { OverviewTabContent } from '@/features/field-operations/plantation/components/overview/OverviewTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/plantation/overview')({
  component: PlantationOverviewPage,
});

function PlantationOverviewPage() {
  return <OverviewTabContent />;
}
