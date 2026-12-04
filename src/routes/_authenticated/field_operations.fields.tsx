import { createFileRoute } from '@tanstack/react-router';
import { FieldsPage } from '@/features/field-operations/fields/components/fields-page';

export const Route = createFileRoute('/_authenticated/field_operations/fields')({
  component: FieldsPage,
});
