import { createFileRoute, redirect } from '@tanstack/react-router';
import { fieldMasterQueryOptions } from '@/features/field-operations/fields/api/use-field-master';
import { FieldsLayout } from '@/features/field-operations/fields/components/fields-layout';

export const Route = createFileRoute('/_authenticated/field_operations/fields')({
  beforeLoad: ({ location }) => {
    if (
      location.pathname === '/field_operations/fields' ||
      location.pathname === '/field_operations/fields/'
    ) {
      throw redirect({ to: '/field_operations/fields/overview' });
    }
  },
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(fieldMasterQueryOptions());
  },
  component: FieldsLayout,
});
