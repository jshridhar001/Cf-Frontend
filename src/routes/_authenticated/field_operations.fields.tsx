import { createFileRoute } from '@tanstack/react-router';
import { fieldMasterQueryOptions } from '@/features/field-operations/fields/api/use-field-master';
import { FieldsPage } from '@/features/field-operations/fields/components/fields-page';

export const Route = createFileRoute('/_authenticated/field_operations/fields')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(fieldMasterQueryOptions());
  },
  component: FieldsPage,
});
