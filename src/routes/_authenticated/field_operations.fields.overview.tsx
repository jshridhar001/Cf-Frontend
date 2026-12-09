import { createFileRoute } from '@tanstack/react-router';
import { OverviewTabContent } from '@/features/field-operations/fields/components/overview/OverviewTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/fields/overview')({
  component: FieldsOverviewPage,
});

function FieldsOverviewPage() {
  return <OverviewTabContent />;
}
