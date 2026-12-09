import { createFileRoute } from '@tanstack/react-router';
import { FieldsListTab } from '@/features/field-operations/fields/components/fields-list-tab';

export const Route = createFileRoute('/_authenticated/field_operations/fields/list')({
  component: FieldsListPage,
});

function FieldsListPage() {
  return <FieldsListTab />;
}
