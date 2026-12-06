import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { canAccessAdminRoutes, isFieldOfficerRole } from '@/features/auth/lib/authorization';

export const Route = createFileRoute('/_authenticated/farmers')({
  beforeLoad: ({ context }) => {
    const role = context.me?.user.role;
    if (!canAccessAdminRoutes(role) && !isFieldOfficerRole(role)) {
      throw redirect({ to: '/dashboard' });
    }
  },
  component: FarmersLayout,
});

function FarmersLayout() {
  return <Outlet />;
}
