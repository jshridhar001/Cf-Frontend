import { createFileRoute, redirect } from '@tanstack/react-router';
import { SeedRequisitionPage } from '@/features/seed-requisition/components/seed-requisition-page';

export const Route = createFileRoute('/_authenticated/seed_requisition')({
  beforeLoad: ({ location }) => {
    if (location.pathname === '/seed_requisition' || location.pathname === '/seed_requisition/') {
      throw redirect({ to: '/seed_requisition/overview' });
    }
  },
  component: SeedRequisitionPage,
});
