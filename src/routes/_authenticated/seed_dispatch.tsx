import { createFileRoute, redirect } from '@tanstack/react-router';
import { SeedDispatchPage } from '@/features/seed-dispatch/components/seed-dispatch-page';

export const Route = createFileRoute('/_authenticated/seed_dispatch')({
  beforeLoad: ({ location }) => {
    if (location.pathname === '/seed_dispatch' || location.pathname === '/seed_dispatch/') {
      throw redirect({ to: '/seed_dispatch/overview' });
    }
  },
  component: SeedDispatchPage,
});
