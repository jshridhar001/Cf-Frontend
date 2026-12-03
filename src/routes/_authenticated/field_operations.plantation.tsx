import { createFileRoute, redirect } from '@tanstack/react-router';
import { PlantationPage } from '@/features/field-operations/plantation/components/plantation-page';

export const Route = createFileRoute('/_authenticated/field_operations/plantation')({
  beforeLoad: ({ location }) => {
    if (
      location.pathname === '/field_operations/plantation' ||
      location.pathname === '/field_operations/plantation/'
    ) {
      throw redirect({ to: '/field_operations/plantation/overview' });
    }
  },
  component: PlantationPage,
});
