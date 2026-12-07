import { ChevronDownIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { useAttendances } from '@/features/field-officer-attendance/api/use-attendances';
import {
  formatAttendanceDate,
  formatAttendanceTime,
} from '@/features/field-officer-attendance/lib/format-attendance';
import { useDailyReport } from '@/features/field-officer-monitor/daily-report/api/use-daily-report';
import { DailyReportEntries } from '@/features/field-officer-monitor/daily-report/components/daily-report-entries';
import {
  COUNT_COLUMNS,
  DEFAULT_TIMEZONE,
} from '@/features/field-officer-monitor/daily-report/lib/format-daily-report';
import {
  type AttendanceDaySummary,
  mergeAttendanceWithActivity,
} from '@/features/field-officer-monitor/lib/day-summary';
import { formatCount } from '@/features/field-officer-monitor/lib/format';
import { getApiErrorMessage } from '@/lib/api-client';
import { cn } from '@/lib/utils';

function DayCard({ day }: { day: AttendanceDaySummary }) {
  const [open, setOpen] = useState(false);
  const hasDetail = Boolean(day.attendance) || day.entries.length > 0;

  return (
    <div className="rounded-2xl border bg-card">
      <button
        type="button"
        className="flex w-full items-start gap-3 p-4 text-left"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        disabled={!hasDetail}
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium">{formatAttendanceDate(day.date) ?? day.date}</p>
            {day.attendance ? (
              <Badge variant="secondary">Present</Badge>
            ) : (
              <Badge variant="outline">No attendance</Badge>
            )}
            {day.counts.total > 0 ? (
              <Badge variant="outline">{formatCount(day.counts.total)} entries</Badge>
            ) : null}
          </div>

          {day.attendance ? (
            <p className="mt-1 text-sm text-muted-foreground">
              {formatAttendanceTime(day.attendance.startTime)} –{' '}
              {formatAttendanceTime(day.attendance.endTime)}
              {day.attendance.fields.length > 0
                ? ` · ${day.attendance.fields.map((field) => field.name).join(', ')}`
                : ''}
            </p>
          ) : (
            <p className="mt-1 text-sm text-muted-foreground">
              Activity recorded without an attendance log.
            </p>
          )}

          {day.counts.total > 0 ? (
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
              {COUNT_COLUMNS.filter((column) => day.counts[column.key] > 0).map((column) => (
                <span key={column.key}>
                  {column.label}: {day.counts[column.key]}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        {hasDetail ? (
          <ChevronDownIcon
            className={cn(
              'mt-1 size-4 shrink-0 text-muted-foreground transition-transform',
              open ? 'rotate-180' : 'rotate-0',
            )}
          />
        ) : null}
      </button>

      {open ? (
        <div className="border-t px-4 py-3">
          {day.attendance?.remarks ? (
            <p className="mb-3 text-sm">
              <span className="text-muted-foreground">Remarks: </span>
              {day.attendance.remarks}
            </p>
          ) : null}
          <DailyReportEntries entries={day.entries} timezone={DEFAULT_TIMEZONE} />
        </div>
      ) : null}
    </div>
  );
}

export function AttendanceTab({ officerId }: { officerId: string }) {
  const attendanceQuery = useAttendances({ officerId });
  const activityQuery = useDailyReport({
    officerId,
    dateBasis: 'createdAt',
    timezone: DEFAULT_TIMEZONE,
  });

  const days = useMemo(
    () => mergeAttendanceWithActivity(attendanceQuery.data ?? [], activityQuery.data?.rows ?? []),
    [attendanceQuery.data, activityQuery.data?.rows],
  );

  const presentDays = days.filter((day) => day.attendance).length;
  const entryDays = days.filter((day) => day.counts.total > 0).length;
  const totalEntries = days.reduce((sum, day) => sum + day.counts.total, 0);

  const pending =
    (attendanceQuery.isPending && attendanceQuery.data === undefined) ||
    (activityQuery.isPending && activityQuery.data === undefined);

  const error = attendanceQuery.error ?? activityQuery.error;

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Attendance & daily summary</CardTitle>
        <CardDescription className="hidden sm:block">
          Each day shows logged attendance together with the field entries made that day.
        </CardDescription>
      </PageCardHeader>
      <PageCardContent className="flex flex-col gap-4">
        {!pending && !error ? (
          <div className="grid gap-2 sm:grid-cols-3">
            <div className="rounded-xl border px-3 py-2">
              <p className="text-xs text-muted-foreground">Days present</p>
              <p className="font-heading text-xl font-semibold tabular-nums">
                {formatCount(presentDays)}
              </p>
            </div>
            <div className="rounded-xl border px-3 py-2">
              <p className="text-xs text-muted-foreground">Days with entries</p>
              <p className="font-heading text-xl font-semibold tabular-nums">
                {formatCount(entryDays)}
              </p>
            </div>
            <div className="rounded-xl border px-3 py-2">
              <p className="text-xs text-muted-foreground">Total entries</p>
              <p className="font-heading text-xl font-semibold tabular-nums">
                {formatCount(totalEntries)}
              </p>
            </div>
          </div>
        ) : null}

        {pending ? <DataTableSkeleton /> : null}

        {error && days.length === 0 ? (
          <p role="alert" className="text-sm text-destructive">
            {getApiErrorMessage(error, 'Could not load attendance.')}
          </p>
        ) : null}

        {!pending && days.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No attendance or activity recorded for this officer yet.
          </p>
        ) : null}

        {!pending && days.length > 0 ? (
          <div className="flex flex-col gap-3">
            {days.map((day) => (
              <DayCard key={day.date} day={day} />
            ))}
          </div>
        ) : null}
      </PageCardContent>
    </PageCard>
  );
}
