import { createFileRoute, redirect } from '@tanstack/react-router';
import { z } from 'zod';
import { canAccessAdminRoutes } from '@/features/auth/lib/authorization';
import { DailyReportPage } from '@/features/field-officer-monitor/daily-report/components/daily-report-page';
import { DAILY_REPORT_DATE_BASES } from '@/features/field-officer-monitor/daily-report/types';

const dateOnly = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .optional()
  .catch(undefined);

const dailyReportSearchSchema = z.object({
  startDate: dateOnly,
  endDate: dateOnly,
  allTime: z
    .union([z.boolean(), z.enum(['true', 'false'])])
    .optional()
    .transform((value) => (value === undefined ? undefined : value === true || value === 'true'))
    .catch(undefined),
  dateBasis: z.enum(DAILY_REPORT_DATE_BASES).optional().catch(undefined),
  officerId: z.string().min(1).optional().catch(undefined),
});

export const Route = createFileRoute('/_authenticated/field_activity_daily_report')({
  validateSearch: dailyReportSearchSchema,
  beforeLoad: ({ context }) => {
    if (!canAccessAdminRoutes(context.me?.user.role)) {
      throw redirect({ to: '/dashboard' });
    }
  },
  component: FieldActivityDailyReportRoute,
});

function FieldActivityDailyReportRoute() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <DailyReportPage
      search={search}
      onSearchChange={(next) => {
        void navigate({
          search: {
            startDate: next.startDate,
            endDate: next.endDate,
            allTime: next.allTime,
            dateBasis: next.dateBasis,
            officerId: next.officerId,
          },
          replace: true,
        });
      }}
    />
  );
}
