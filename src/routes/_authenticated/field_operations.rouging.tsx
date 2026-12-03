import { createFileRoute, redirect } from '@tanstack/react-router';
import { RougingPage } from '@/features/field-operations/rouging/components/rouging-page';

export const Route = createFileRoute('/_authenticated/field_operations/rouging')({
  beforeLoad: ({ location }) => {
    if (
      location.pathname === '/field_operations/rouging' ||
      location.pathname === '/field_operations/rouging/'
    ) {
      throw redirect({ to: '/field_operations/rouging/overview' });
    }
  },
  component: RougingPage,
});
