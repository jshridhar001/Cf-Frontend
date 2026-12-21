import { CalendarClock, Loader2, RotateCcw, Save } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  type TaskScheduleSetting,
  useApplyTaskSchedule,
  useTaskSchedule,
  useUpdateTaskSchedule,
} from '@/features/master/api/use-task-schedule';
import { getApiErrorMessage } from '@/lib/api-client';

function parseDays(value: string): number | null {
  const days = Number(value);
  return Number.isInteger(days) && days > 0 && days <= 365 ? days : null;
}

export function TaskScheduleTabContent() {
  const { data: settings, isPending, isError, error } = useTaskSchedule();
  const updateSchedule = useUpdateTaskSchedule();
  const applySchedule = useApplyTaskSchedule();
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [confirmApplyOpen, setConfirmApplyOpen] = useState(false);

  useEffect(() => {
    if (!settings) return;
    setDrafts(Object.fromEntries(settings.map((setting) => [setting.key, String(setting.days)])));
  }, [settings]);

  const changed = useMemo(
    () =>
      (settings ?? []).filter((setting) => {
        const draft = drafts[setting.key];
        return draft !== undefined && draft !== String(setting.days);
      }),
    [settings, drafts],
  );
  const hasInvalid = Object.values(drafts).some((value) => parseDays(value) === null);

  function handleSave() {
    const values = changed.map((setting) => ({
      key: setting.key,
      days: parseDays(drafts[setting.key] ?? '') ?? setting.days,
    }));
    if (values.length > 0) updateSchedule.mutate(values);
  }

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarClock className="size-4" />
          Task Schedule
        </CardTitle>
        <CardDescription className="hidden sm:block">
          Days after planting (or dehaulming) when each field task falls due. Saved values apply to
          new plantations. Use “Apply to open tasks” to reschedule existing open tasks.
        </CardDescription>
        <CardAction className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            className="min-h-11 md:min-h-9"
            disabled={changed.length > 0 || applySchedule.isPending || !settings}
            onClick={() => setConfirmApplyOpen(true)}
          >
            <RotateCcw data-icon="inline-start" />
            Apply to open tasks
          </Button>
          <Button
            type="button"
            className="min-h-11 md:min-h-9"
            disabled={changed.length === 0 || hasInvalid || updateSchedule.isPending}
            onClick={handleSave}
          >
            {updateSchedule.isPending ? (
              <Loader2 className="size-4 animate-spin" data-icon="inline-start" />
            ) : (
              <Save data-icon="inline-start" />
            )}
            Save
          </Button>
        </CardAction>
      </PageCardHeader>
      <PageCardContent>
        {isPending ? <DataTableSkeleton /> : null}
        {isError ? (
          <p className="text-sm text-destructive">
            {getApiErrorMessage(error, 'Failed to load the task schedule.')}
          </p>
        ) : null}
        {settings ? (
          <div className="overflow-hidden rounded-md border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead>Rule</TableHead>
                  <TableHead className="w-32">Days</TableHead>
                  <TableHead className="hidden w-28 sm:table-cell">Default</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {settings.map((setting) => (
                  <ScheduleRow
                    key={setting.key}
                    setting={setting}
                    value={drafts[setting.key] ?? String(setting.days)}
                    onChange={(value) =>
                      setDrafts((current) => ({ ...current, [setting.key]: value }))
                    }
                  />
                ))}
              </TableBody>
            </Table>
          </div>
        ) : null}
      </PageCardContent>
      <AlertDialog open={confirmApplyOpen} onOpenChange={setConfirmApplyOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reschedule open tasks?</AlertDialogTitle>
            <AlertDialogDescription>
              Every pending or in-progress task gets new dates from these offsets. Due dates that
              were changed by hand are overwritten. Completed tasks are not touched.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={applySchedule.isPending}>Cancel</AlertDialogCancel>
            <Button
              type="button"
              disabled={applySchedule.isPending}
              onClick={() =>
                applySchedule.mutate(undefined, { onSuccess: () => setConfirmApplyOpen(false) })
              }
            >
              {applySchedule.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
              Reschedule
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageCard>
  );
}

function ScheduleRow({
  setting,
  value,
  onChange,
}: {
  setting: TaskScheduleSetting;
  value: string;
  onChange: (value: string) => void;
}) {
  const invalid = parseDays(value) === null;
  return (
    <TableRow>
      <TableCell className="whitespace-normal">
        <label htmlFor={`task-schedule-${setting.key}`}>{setting.label}</label>
      </TableCell>
      <TableCell>
        <Input
          id={`task-schedule-${setting.key}`}
          inputMode="numeric"
          className="h-11 w-24 tabular-nums sm:h-9"
          value={value}
          aria-invalid={invalid}
          onChange={(event) => onChange(event.target.value.replace(/[^\d]/g, ''))}
        />
      </TableCell>
      <TableCell className="hidden text-muted-foreground tabular-nums sm:table-cell">
        {setting.defaultDays}
      </TableCell>
    </TableRow>
  );
}
