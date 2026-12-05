import { createFileRoute, redirect } from '@tanstack/react-router';
import { canAccessAdminRoutes } from '@/features/auth/lib/authorization';
import { CfReportPage } from '@/features/cf-report/components/cf-report-page';

export const Route = createFileRoute('/_authenticated/cf_report')({
  beforeLoad: ({ context, location }) => {
    if (!canAccessAdminRoutes(context.me?.user.role)) {
      throw redirect({ to: '/dashboard' });
    }
    // Temporarily default to Report while Overview is hidden
    if (
      location.pathname === '/cf_report' ||
      location.pathname === '/cf_report/' ||
      location.pathname === '/cf_report/overview'
    ) {
      throw redirect({ to: '/cf_report/report' });
    }
  },
  component: CfReportPage,
});
