import { formatDateOnlyString, parseDateOnlyString } from '@/components/ui/date-picker';
import type {
  FieldTask,
  FieldTaskActivityType,
} from '@/features/field-operations/field-task/types';
import { activityLabel, localToday } from '@/features/task-manager/lib/task-view';

export const ACTIVITY_BAR_CLASS: Record<FieldTaskActivityType, string> = {
  ROUGING: 'bg-amber-500',
  STRIP_TEST_PRE_DEHAULMING: 'bg-blue-600',
  DEHAULMING: 'bg-emerald-600',
  STRIP_TEST_POST_DEHAULMING: 'bg-orange-500',
  HARVESTING_ADVISORY: 'bg-violet-600',
};

export type ScheduleActivity = {
  id: string;
  label: string;
  activityType: FieldTaskActivityType;
  left: number;
  width: number;
  fieldName: string;
  rowNumber: number;
  startDate: string;
  endDate: string;
  completed: boolean;
};

export type ScheduleTask = {
  id: string;
  text: string;
  start?: Date;
  end?: Date;
  type: 'summary' | 'task';
  parent?: string;
  open?: boolean;
  rollup?: boolean;
  activityType?: FieldTaskActivityType;
  completed?: boolean;
  activities?: ScheduleActivity[];
  fieldId?: string;
  farmerId?: string;
  fieldName?: string;
  farmerName?: string;
  rowNumber?: number;
};

export type OfficerSchedule = {
  officerName: string;
  fieldCount: number;
  taskCount: number;
  start: Date | null;
  end: Date | null;
  todayInRange: boolean;
  tasks: ScheduleTask[];
};

// Date comparison with `<`/`>` is intended; Math.min/max would coerce to numbers.
function earlierOf(a: Date, b: Date) {
  return b < a ? b : a;
}

function laterOf(a: Date, b: Date) {
  return b > a ? b : a;
}

function dayIndex(date: Date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
}

function nextDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
}

/** SVAR skips a bar when start and end fall on the same day, even with inclusiveEnd. */
function ganttBarEnd(start: Date, end: Date) {
  return dayIndex(end) > dayIndex(start) ? end : nextDay(start);
}

function placeActivity(start: Date, end: Date, rangeStart: Date, rangeEnd: Date) {
  const origin = dayIndex(rangeStart);
  const span = dayIndex(rangeEnd) - origin + 1;
  const left = ((dayIndex(start) - origin) / span) * 100;
  const width = ((dayIndex(end) - dayIndex(start) + 1) / span) * 100;
  return { left, width };
}

/** Task dates may arrive as YYYY-MM-DD or as a timestamp that starts with that day. */
export function parseTaskDate(value: string) {
  return parseDateOnlyString(value.trim().slice(0, 10));
}

function calendarDate(value: string) {
  return value.trim().slice(0, 10);
}

/** Completed strip tests stay on the chart so every field still shows that bar. */
function includeOnSchedule(task: FieldTask) {
  return task.status !== 'DONE' || task.activityType === 'STRIP_TEST_PRE_DEHAULMING';
}

export function buildOfficerSchedule(tasks: FieldTask[], today = localToday()): OfficerSchedule {
  const officerName = tasks[0]?.assignedOfficer?.name || 'Officer';
  const dated = tasks.flatMap((task) => {
    if (!includeOnSchedule(task)) return [];
    const start = parseTaskDate(task.startDate);
    const end = parseTaskDate(task.endDate);
    return start && end ? [{ task, start, end }] : [];
  });

  if (dated.length === 0) {
    return {
      officerName,
      fieldCount: 0,
      taskCount: 0,
      start: null,
      end: null,
      todayInRange: false,
      tasks: [],
    };
  }

  const rangeStart = dated.reduce(
    (earliest, item) => earlierOf(earliest, item.start),
    dated[0].start,
  );
  const rangeEnd = dated.reduce((latest, item) => laterOf(latest, item.end), dated[0].end);
  const todayDate = parseTaskDate(today);
  const todayInRange = Boolean(
    todayDate &&
      dayIndex(todayDate) >= dayIndex(rangeStart) &&
      dayIndex(todayDate) <= dayIndex(rangeEnd),
  );

  const fieldOrder: string[] = [];
  const byField = new Map<string, typeof dated>();
  for (const item of dated) {
    const existing = byField.get(item.task.fieldId);
    if (existing) {
      existing.push(item);
      continue;
    }
    fieldOrder.push(item.task.fieldId);
    byField.set(item.task.fieldId, [item]);
  }

  const scheduleTasks: ScheduleTask[] = [];
  fieldOrder.forEach((fieldId, index) => {
    const items = byField.get(fieldId) ?? [];
    const first = items[0];
    if (!first) return;
    const summaryId = `field:${fieldId}`;
    const fieldStart = items.reduce(
      (earliest, item) => earlierOf(earliest, item.start),
      first.start,
    );
    const fieldEnd = items.reduce((latest, item) => laterOf(latest, item.end), first.end);

    scheduleTasks.push({
      id: summaryId,
      text: first.task.field.name,
      type: 'summary',
      open: false,
      start: fieldStart,
      end: ganttBarEnd(fieldStart, fieldEnd),
      fieldId,
      farmerId: first.task.field.farmerId,
      fieldName: first.task.field.name,
      farmerName: first.task.field.farmer?.name || '—',
      rowNumber: index + 1,
      activities: items.map((item) => ({
        id: item.task.id,
        label: activityLabel(item.task.activityType),
        activityType: item.task.activityType,
        fieldName: first.task.field.name,
        rowNumber: index + 1,
        startDate: calendarDate(item.task.startDate),
        endDate: calendarDate(item.task.endDate),
        completed: item.task.status === 'DONE',
        ...placeActivity(item.start, item.end, fieldStart, fieldEnd),
      })),
    });

    for (const item of items) {
      scheduleTasks.push({
        id: item.task.id,
        text: activityLabel(item.task.activityType),
        type: 'task',
        parent: summaryId,
        rollup: true,
        start: item.start,
        end: ganttBarEnd(item.start, item.end),
        activityType: item.task.activityType,
        completed: item.task.status === 'DONE',
      });
    }
  });

  return {
    officerName,
    fieldCount: fieldOrder.length,
    taskCount: dated.length,
    start: rangeStart,
    end: rangeEnd,
    todayInRange,
    tasks: scheduleTasks,
  };
}

export function formatScheduleDay(date: Date | null) {
  return date ? formatDateOnlyString(date) : null;
}
