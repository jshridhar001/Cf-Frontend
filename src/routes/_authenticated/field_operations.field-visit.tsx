import { createFileRoute, redirect } from '@tanstack/react-router';
import { FieldVisitPage } from '@/features/field-operations/field-visit/components/field-visit-page';

export const Route = createFileRoute('/_authenticated/field_operations/field-visit')({
  beforeLoad: ({ location }) => {
    if (
      location.pathname === '/field_operations/field-visit' ||
      location.pathname === '/field_operations/field-visit/'
    ) {
      throw redirect({ to: '/field_operations/field-visit/overview' });
    }
  },
  component: FieldVisitPage,
});
