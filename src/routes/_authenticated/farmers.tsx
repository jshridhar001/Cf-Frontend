import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { canAccessAdminRoutes } from '@/features/auth/lib/authorization';

export const Route = createFileRoute('/_authenticated/farmers')({
  beforeLoad: ({ context, location }) => {
    if (!canAccessAdminRoutes(context.me?.user.role)) {
      throw redirect({ to: '/dashboard' });
    }
    if (location.pathname === '/farmers' || location.pathname === '/farmers/') {
      throw redirect({ to: '/master/farmers' });
    }
  },
  component: FarmersLayout,
});

function FarmersLayout() {
  return <Outlet />;
}
