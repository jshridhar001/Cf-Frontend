import { createFileRoute } from '@tanstack/react-router';
import { OverviewTabContent } from '@/features/field-operations/irrigation/components/overview/OverviewTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/irrigation/overview')({
  component: IrrigationOverviewPage,
});

function IrrigationOverviewPage() {
  return <OverviewTabContent />;
}
