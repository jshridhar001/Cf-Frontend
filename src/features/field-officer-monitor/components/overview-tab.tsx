import { Link } from '@tanstack/react-router';
import { endOfMonth, format, startOfMonth } from 'date-fns';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAttendances } from '@/features/field-officer-attendance/api/use-attendances';
import { formatAttendanceDate } from '@/features/field-officer-attendance/lib/format-attendance';
import { useMonitorOfficerSummary } from '@/features/field-officer-monitor/api/use-officer-summary';
import { MonitorKpiStrip } from '@/features/field-officer-monitor/components/monitor-kpi-strip';
import { useDailyReport } from '@/features/field-officer-monitor/daily-report/api/use-daily-report';
import { DailyReportEntries } from '@/features/field-officer-monitor/daily-report/components/daily-report-entries';
import {
  COUNT_COLUMNS,
  DEFAULT_TIMEZONE,
} from '@/features/field-officer-monitor/daily-report/lib/format-daily-report';
import { formatCount } from '@/features/field-officer-monitor/lib/format';
import { buildTaskPulse } from '@/features/field-officer-monitor/lib/task-pulse';
import { useOfficerFieldTasks } from '@/features/task-manager/api/use-field-tasks';
import { getApiErrorMessage } from '@/lib/api-client';

const DATE_ONLY = 'yyyy-MM-dd';

function PulseCard({
  label,
  value,
  tone = 'default',
}: {
  label: string;
  value: number;
  tone?: 'default' | 'warning' | 'danger' | 'success';
}) {
  const toneClass =
    tone === 'danger'
      ? 'text-destructive'
      : tone === 'warning'
        ? 'text-amber-700 dark:text-amber-300'
        : tone === 'success'
          ? 'text-emerald-700 dark:text-emerald-300'
          : 'text-foreground';

  return (
    <div className="rounded-xl border bg-card p-4">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
      <p className={`mt-1 font-heading text-2xl font-semibold tabular-nums ${toneClass}`}>
        {formatCount(value)}
      </p>
    </div>
  );
}

export function OverviewTab({ officerId }: { officerId: string }) {
  const now = new Date();
  const monthStart = format(startOfMonth(now), DATE_ONLY);
  const monthEnd = format(endOfMonth(now), DATE_ONLY);

  const summaryQuery = useMonitorOfficerSummary(officerId);
  const tasksQuery = useOfficerFieldTasks(officerId);
  const attendanceQuery = useAttendances({ officerId });
  const activityQuery = useDailyReport({
    officerId,
    startDate: monthStart,
    endDate: monthEnd,
    dateBasis: 'createdAt',
    timezone: DEFAULT_TIMEZONE,
  });

  const pulse = buildTaskPulse(tasksQuery.data ?? []);
  const lastAttendance = [...(attendanceQuery.data ?? [])].sort((a, b) =>
    b.attendanceDate.localeCompare(a.attendanceDate),
  )[0];
  const recentRows = (activityQuery.data?.rows ?? []).slice(0, 3);
  const recentEntries = recentRows.flatMap((row) => row.entries).slice(0, 6);

  const loading =
    summaryQuery.isPending ||
    tasksQuery.isPending ||
    attendanceQuery.isPending ||
    activityQuery.isPending;

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  const error =
    summaryQuery.error ?? tasksQuery.error ?? attendanceQuery.error ?? activityQuery.error;
  if (error && !summaryQuery.data) {
    return (
      <p role="alert" className="text-sm text-destructive">
        {getApiErrorMessage(error, 'Could not load overview.')}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      {summaryQuery.data ? <MonitorKpiStrip summary={summaryQuery.data} /> : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <PulseCard label="Pending" value={pulse.pending} tone="warning" />
        <PulseCard label="Due soon" value={pulse.dueSoon} tone="warning" />
        <PulseCard label="Overdue" value={pulse.overdue} tone="danger" />
        <PulseCard label="In progress" value={pulse.inProgress} />
        <PulseCard label="Done" value={pulse.done} tone="success" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <PageCard>
          <PageCardHeader>
            <CardTitle>Attendance</CardTitle>
            <CardDescription>Most recent logged day.</CardDescription>
          </PageCardHeader>
          <PageCardContent>
            {lastAttendance ? (
              <div className="flex flex-col gap-1">
                <p className="font-medium">{formatAttendanceDate(lastAttendance.attendanceDate)}</p>
                <p className="text-sm text-muted-foreground">
                  {lastAttendance.fields.length} fields visited
                  {lastAttendance.remarks ? ` · ${lastAttendance.remarks}` : ''}
                </p>
                <Link
                  to="/field_officer_monitor/$officerId/attendance"
                  params={{ officerId }}
                  className="mt-2 text-sm font-medium text-primary hover:underline"
                >
                  View attendance
                </Link>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No attendance logged yet.</p>
            )}
          </PageCardContent>
        </PageCard>

        <PageCard>
          <PageCardHeader>
            <CardTitle>This month</CardTitle>
            <CardDescription>Entries recorded in the current month.</CardDescription>
          </PageCardHeader>
          <PageCardContent>
            {activityQuery.data ? (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {COUNT_COLUMNS.map((column) => (
                  <div key={column.key} className="rounded-lg border px-3 py-2">
                    <p className="text-xs text-muted-foreground">{column.label}</p>
                    <p className="font-semibold tabular-nums">
                      {formatCount(activityQuery.data.totals[column.key])}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No activity this month.</p>
            )}
          </PageCardContent>
        </PageCard>
      </div>

      <PageCard>
        <PageCardHeader>
          <CardTitle>Recent activity</CardTitle>
          <CardDescription>Latest field entries for this officer.</CardDescription>
        </PageCardHeader>
        <PageCardContent>
          {recentEntries.length > 0 ? (
            <DailyReportEntries entries={recentEntries} timezone={DEFAULT_TIMEZONE} />
          ) : (
            <p className="text-sm text-muted-foreground">No recent entries.</p>
          )}
          <Link
            to="/field_officer_monitor/$officerId/activity"
            params={{ officerId }}
            className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
          >
            Open full activity
          </Link>
        </PageCardContent>
      </PageCard>
    </div>
  );
}
