import { createFileRoute } from '@tanstack/react-router';
import { isFieldOfficerRole } from '@/features/auth/lib/authorization';
import { DashboardPage } from '@/features/dashboard/components/dashboard-page';
import { fieldSummaryQueryOptions } from '@/features/field-officer-dashboard/api/use-field-summary';
import { officerFarmersQueryOptions } from '@/features/field-officer-dashboard/api/use-officer-farmers';

export const Route = createFileRoute('/_authenticated/dashboard')({
  loader: async ({ context }) => {
    const role = context.me?.user.role;
    if (!isFieldOfficerRole(role)) {
      return;
    }

    await Promise.all([
      context.queryClient.ensureQueryData(officerFarmersQueryOptions()),
      context.queryClient.ensureQueryData(fieldSummaryQueryOptions()),
    ]);
  },
  component: DashboardPage,
});
