import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { canAccessAdminRoutes } from '@/features/auth/lib/authorization';

export const Route = createFileRoute('/_authenticated/farmers')({
  beforeLoad: ({ context }) => {
    if (!canAccessAdminRoutes(context.me?.user.role)) {
      throw redirect({ to: '/dashboard' });
    }
  },
  component: FarmersLayout,
});

function FarmersLayout() {
  return <Outlet />;
}
