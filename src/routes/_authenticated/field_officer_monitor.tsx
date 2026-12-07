import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { canAccessAdminRoutes } from '@/features/auth/lib/authorization';

export const Route = createFileRoute('/_authenticated/field_officer_monitor')({
  beforeLoad: ({ context }) => {
    if (!canAccessAdminRoutes(context.me?.user.role)) {
      throw redirect({ to: '/dashboard' });
    }
  },
  component: FieldOfficerMonitorLayout,
});

function FieldOfficerMonitorLayout() {
  return <Outlet />;
}
