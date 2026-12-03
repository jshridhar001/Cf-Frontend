import { createFileRoute, redirect } from '@tanstack/react-router';
import { IrrigationPage } from '@/features/field-operations/irrigation/components/irrigation-page';

export const Route = createFileRoute('/_authenticated/field_operations/irrigation')({
  beforeLoad: ({ location }) => {
    if (
      location.pathname === '/field_operations/irrigation' ||
      location.pathname === '/field_operations/irrigation/'
    ) {
      throw redirect({ to: '/field_operations/irrigation/overview' });
    }
  },
  component: IrrigationPage,
});
