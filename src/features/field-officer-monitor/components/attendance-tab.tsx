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
import type { FieldOfficerAttendance } from '@/features/field-officer-attendance/types';
import { formatCount } from '@/features/field-officer-monitor/lib/format';
import { getApiErrorMessage } from '@/lib/api-client';
import { cn } from '@/lib/utils';

function AttendanceCard({ attendance }: { attendance: FieldOfficerAttendance }) {
  const [open, setOpen] = useState(false);
  const hasDetail = Boolean(attendance.remarks?.trim());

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
            <p className="font-medium">
              {formatAttendanceDate(attendance.attendanceDate) ?? attendance.attendanceDate}
            </p>
            <Badge variant="secondary">Present</Badge>
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            {formatAttendanceTime(attendance.startTime)} –{' '}
            {formatAttendanceTime(attendance.endTime)}
            {attendance.kmsTravelled?.trim() ? ` · ${attendance.kmsTravelled.trim()} km` : ''}
            {attendance.fields.length > 0
              ? ` · ${attendance.fields.map((field) => field.name).join(', ')}`
              : ''}
          </p>
          {(attendance.startingLocation?.trim() || attendance.endingLocation?.trim()) && (
            <p className="mt-1 text-sm text-muted-foreground">
              {[attendance.startingLocation?.trim(), attendance.endingLocation?.trim()]
                .filter(Boolean)
                .join(' → ')}
            </p>
          )}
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

      {open && attendance.remarks?.trim() ? (
        <div className="border-t px-4 py-3">
          <p className="text-sm">
            <span className="text-muted-foreground">Remarks: </span>
            {attendance.remarks}
          </p>
        </div>
      ) : null}
    </div>
  );
}

export function AttendanceTab({ officerId }: { officerId: string }) {
  const attendanceQuery = useAttendances({ officerId });

  const attendances = useMemo(
    () =>
      [...(attendanceQuery.data ?? [])].sort((a, b) =>
        b.attendanceDate.localeCompare(a.attendanceDate),
      ),
    [attendanceQuery.data],
  );

  const pending = attendanceQuery.isPending && attendanceQuery.data === undefined;
  const error = attendanceQuery.error;

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Attendance</CardTitle>
        <CardDescription className="hidden sm:block">
          Logged attendance days for this officer.
        </CardDescription>
      </PageCardHeader>
      <PageCardContent className="flex flex-col gap-4">
        {!pending && !error ? (
          <div className="max-w-xs rounded-xl border px-3 py-2">
            <p className="text-xs text-muted-foreground">Days present</p>
            <p className="font-heading text-xl font-semibold tabular-nums">
              {formatCount(attendances.length)}
            </p>
          </div>
        ) : null}

        {pending ? <DataTableSkeleton /> : null}

        {error && attendances.length === 0 ? (
          <p role="alert" className="text-sm text-destructive">
            {getApiErrorMessage(error, 'Could not load attendance.')}
          </p>
        ) : null}

        {!pending && attendances.length === 0 ? (
          <p className="text-sm text-muted-foreground">No attendance logged for this officer yet.</p>
        ) : null}

        {!pending && attendances.length > 0 ? (
          <div className="flex flex-col gap-3">
            {attendances.map((attendance) => (
              <AttendanceCard key={attendance.id} attendance={attendance} />
            ))}
          </div>
        ) : null}
      </PageCardContent>
    </PageCard>
  );
}
