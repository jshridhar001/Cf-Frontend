import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { canAccessAdminRoutes } from '@/features/auth/lib/authorization';

export const Route = createFileRoute('/_authenticated/families')({
  beforeLoad: ({ context, location }) => {
    if (!canAccessAdminRoutes(context.me?.user.role)) {
      throw redirect({ to: '/dashboard' });
    }
    if (location.pathname === '/families' || location.pathname === '/families/') {
      throw redirect({ to: '/farmers' });
    }
  },
  component: FamiliesLayout,
});

function FamiliesLayout() {
  return <Outlet />;
}
