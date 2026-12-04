import { createFileRoute, redirect } from '@tanstack/react-router';
import { canAccessAdminRoutes } from '@/features/auth/lib/authorization';
import { SeedRequisitionPage } from '@/features/seed-requisition/components/seed-requisition-page';

export const Route = createFileRoute('/_authenticated/seed_requisition')({
  beforeLoad: ({ context, location }) => {
    if (!canAccessAdminRoutes(context.me?.user.role)) {
      throw redirect({ to: '/dashboard' });
    }
    if (location.pathname === '/seed_requisition' || location.pathname === '/seed_requisition/') {
      throw redirect({ to: '/seed_requisition/overview' });
    }
  },
  component: SeedRequisitionPage,
});
