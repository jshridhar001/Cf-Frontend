import { createFileRoute } from '@tanstack/react-router';
import { endOfMonth, format, startOfMonth } from 'date-fns';
import { attendancesQueryOptions } from '@/features/field-officer-attendance/api/use-attendances';
import { monitorOfficerSummaryQueryOptions } from '@/features/field-officer-monitor/api/use-officer-summary';
import { OverviewTab } from '@/features/field-officer-monitor/components/overview-tab';
import { dailyReportQueryOptions } from '@/features/field-officer-monitor/daily-report/api/use-daily-report';
import { DEFAULT_TIMEZONE } from '@/features/field-officer-monitor/daily-report/lib/format-daily-report';
import { officerFieldTasksQueryOptions } from '@/features/task-manager/api/use-field-tasks';

const DATE_ONLY = 'yyyy-MM-dd';

export const Route = createFileRoute('/_authenticated/field_officer_monitor/$officerId/overview')({
  loader: ({ context, params }) => {
    const { officerId } = params;
    const now = new Date();
    const monthStart = format(startOfMonth(now), DATE_ONLY);
    const monthEnd = format(endOfMonth(now), DATE_ONLY);

    void context.queryClient.prefetchQuery(monitorOfficerSummaryQueryOptions(officerId));
    void context.queryClient.prefetchQuery(officerFieldTasksQueryOptions(officerId));
    void context.queryClient.prefetchQuery(attendancesQueryOptions({ officerId }));
    void context.queryClient.prefetchQuery(
      dailyReportQueryOptions({
        officerId,
        startDate: monthStart,
        endDate: monthEnd,
        dateBasis: 'createdAt',
        timezone: DEFAULT_TIMEZONE,
      }),
    );
  },
  component: OverviewRoute,
});

function OverviewRoute() {
  const { officerId } = Route.useParams();
  return <OverviewTab officerId={officerId} />;
}
