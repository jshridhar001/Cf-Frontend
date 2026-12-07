import { createFileRoute, redirect } from '@tanstack/react-router';
import { z } from 'zod';

const dateOnly = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .optional()
  .catch(undefined);

const legacyDailyReportSearchSchema = z.object({
  startDate: dateOnly,
  endDate: dateOnly,
  allTime: z
    .union([z.boolean(), z.enum(['true', 'false'])])
    .optional()
    .transform((value) => (value === undefined ? undefined : value === true || value === 'true'))
    .catch(undefined),
  dateBasis: z.enum(['createdAt', 'activityDate']).optional().catch(undefined),
  officerId: z.string().min(1).optional().catch(undefined),
});

export const Route = createFileRoute('/_authenticated/field_operations/field-officer-daily-report')(
  {
    validateSearch: legacyDailyReportSearchSchema,
    beforeLoad: ({ search }) => {
      if (search.officerId) {
        throw redirect({
          to: '/field_officer_monitor/$officerId/activity',
          params: { officerId: search.officerId },
          search: {
            startDate: search.startDate,
            endDate: search.endDate,
            allTime: search.allTime,
            dateBasis: search.dateBasis,
          },
        });
      }

      throw redirect({
        to: '/field_activity_daily_report',
        search: {
          startDate: search.startDate,
          endDate: search.endDate,
          allTime: search.allTime,
          dateBasis: search.dateBasis,
        },
      });
    },
  },
);
