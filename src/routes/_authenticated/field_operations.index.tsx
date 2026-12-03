import { createFileRoute } from '@tanstack/react-router';
import { FieldOperationsPage } from '@/features/field-operations/components/field-operations-page';

export const Route = createFileRoute('/_authenticated/field_operations/')({
  component: FieldOperationsPage,
});
