import { createFileRoute, redirect } from '@tanstack/react-router';
import { canAccessAdminRoutes } from '@/features/auth/lib/authorization';
import { ColdStoragePage } from '@/features/cold-storage/components/cold-storage-page';

export const Route = createFileRoute('/_authenticated/cold_storage')({
  beforeLoad: ({ context, location }) => {
    if (!canAccessAdminRoutes(context.me?.user.role)) {
      throw redirect({ to: '/dashboard' });
    }
    if (location.pathname === '/cold_storage' || location.pathname === '/cold_storage/') {
      throw redirect({ to: '/cold_storage/overview' });
    }
  },
  component: ColdStoragePage,
});
