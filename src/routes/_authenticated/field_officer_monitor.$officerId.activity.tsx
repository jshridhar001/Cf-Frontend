import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { ActivityTab } from '@/features/field-officer-monitor/components/activity-tab';
import { DAILY_REPORT_DATE_BASES } from '@/features/field-officer-monitor/daily-report/types';

const dateOnly = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .optional()
  .catch(undefined);

const activitySearchSchema = z.object({
  startDate: dateOnly,
  endDate: dateOnly,
  allTime: z
    .union([z.boolean(), z.enum(['true', 'false'])])
    .optional()
    .transform((value) => (value === undefined ? undefined : value === true || value === 'true'))
    .catch(undefined),
  dateBasis: z.enum(DAILY_REPORT_DATE_BASES).optional().catch(undefined),
});

export const Route = createFileRoute('/_authenticated/field_officer_monitor/$officerId/activity')({
  validateSearch: activitySearchSchema,
  component: ActivityRoute,
});

function ActivityRoute() {
  const { officerId } = Route.useParams();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <ActivityTab
      officerId={officerId}
      search={search}
      onSearchChange={(next) => {
        void navigate({
          search: {
            startDate: next.startDate,
            endDate: next.endDate,
            allTime: next.allTime,
            dateBasis: next.dateBasis,
          },
          replace: true,
        });
      }}
    />
  );
}
