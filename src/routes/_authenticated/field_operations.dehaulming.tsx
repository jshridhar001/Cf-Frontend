import { createFileRoute, redirect } from '@tanstack/react-router';
import { DehaulmingPage } from '@/features/field-operations/dehaulming/components/dehaulming-page';

export const Route = createFileRoute('/_authenticated/field_operations/dehaulming')({
  beforeLoad: ({ location }) => {
    if (
      location.pathname === '/field_operations/dehaulming' ||
      location.pathname === '/field_operations/dehaulming/'
    ) {
      throw redirect({ to: '/field_operations/dehaulming/overview' });
    }
  },
  component: DehaulmingPage,
});
