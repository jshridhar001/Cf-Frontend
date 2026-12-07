import { useMemo } from 'react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCount } from '@/features/field-officer-monitor/lib/format';
import { buildTaskPulse } from '@/features/field-officer-monitor/lib/task-pulse';
import { useOfficerFieldTasks } from '@/features/task-manager/api/use-field-tasks';
import { OfficerFieldTimeline } from '@/features/task-manager/components/officer-field-timeline';
import { TaskList } from '@/features/task-manager/components/task-manager-page';
import { buildOfficerSchedule } from '@/features/task-manager/lib/officer-schedule';
import { getApiErrorMessage } from '@/lib/api-client';

function countLabel(count: number, singular: string, plural: string) {
  return `${count.toLocaleString('en-IN')} ${count === 1 ? singular : plural}`;
}

export function TasksTab({ officerId }: { officerId: string }) {
  const tasksQuery = useOfficerFieldTasks(officerId);
  const schedule = useMemo(() => buildOfficerSchedule(tasksQuery.data ?? []), [tasksQuery.data]);
  const pulse = useMemo(() => buildTaskPulse(tasksQuery.data ?? []), [tasksQuery.data]);

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'Pending', value: pulse.pending },
          { label: 'Due soon', value: pulse.dueSoon },
          { label: 'Overdue', value: pulse.overdue },
          { label: 'In progress', value: pulse.inProgress },
          { label: 'Done', value: pulse.done },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border bg-card px-3 py-2">
            <p className="text-xs text-muted-foreground">{item.label}</p>
            <p className="font-heading text-xl font-semibold tabular-nums">
              {tasksQuery.isPending ? '—' : formatCount(item.value)}
            </p>
          </div>
        ))}
      </div>

      <PageCard>
        <PageCardHeader>
          <CardTitle>Season schedule</CardTitle>
          <CardDescription className="hidden sm:block">
            Timeline of field tasks assigned to this officer.
          </CardDescription>
        </PageCardHeader>
        <PageCardContent className="flex flex-col gap-4">
          {tasksQuery.isPending ? (
            <div className="flex flex-col gap-2">
              <Skeleton className="h-8 w-full max-w-md" />
              <Skeleton className="h-48 w-full" />
            </div>
          ) : null}

          {tasksQuery.isError ? (
            <p className="text-sm text-destructive">
              {getApiErrorMessage(tasksQuery.error, "Couldn't load this officer's tasks.")}
            </p>
          ) : null}

          {tasksQuery.isSuccess ? (
            <>
              <div className="flex flex-col gap-1">
                <h2 className="text-lg font-semibold tracking-tight">
                  {schedule.officerName} Timeline
                </h2>
                <p className="text-sm text-muted-foreground">
                  {countLabel(schedule.fieldCount, 'field', 'fields')} ·{' '}
                  {countLabel(schedule.taskCount, 'task', 'tasks')}
                </p>
              </div>
              <OfficerFieldTimeline schedule={schedule} linkFarmers />
            </>
          ) : null}
        </PageCardContent>
      </PageCard>

      <PageCard>
        <PageCardHeader>
          <CardTitle>Task list</CardTitle>
          <CardDescription className="hidden sm:block">
            Pending, due, overdue, and completed tasks for this officer.
          </CardDescription>
        </PageCardHeader>
        <PageCardContent>
          <TaskList
            tasks={tasksQuery.data}
            isPending={tasksQuery.isPending}
            isError={tasksQuery.isError}
            error={tasksQuery.error}
            showOfficer={false}
            searchPlaceholder="Search by task, field, farmer..."
          />
        </PageCardContent>
      </PageCard>
    </div>
  );
}
