import { format } from 'date-fns';
import { parseDateOnlyString } from '@/components/ui/date-picker';
import type { TaskListItem } from '@/features/task-manager/lib/task-view';
import {
  isReportDateRangeActive,
  isReportDateRangeInvalid,
  type ReportDateAccessors,
  type ReportDateBasisOption,
  type ReportDateRangeFilter,
} from '@/lib/report-date-range';

export const TASK_DATE_BASIS_OPTIONS: ReadonlyArray<ReportDateBasisOption> = [
  { value: 'activityDate', label: 'Due date' },
  { value: 'createdAt', label: 'system_entry_date' },
];

export const DEFAULT_TASK_DATE_RANGE: ReportDateRangeFilter = {
  dateBasis: 'activityDate',
};

export const TASK_DATE_ACCESSORS: ReportDateAccessors<TaskListItem> = {
  createdAt: (item) => item.task.createdAt,
  activityDate: (item) => item.task.dueDate,
};

function formatCalendarDate(value: string) {
  const date = parseDateOnlyString(value);
  return date ? format(date, 'd MMM yyyy') : value;
}

export function formatTaskDateRangeSummary(filter: ReportDateRangeFilter): string | null {
  if (!isReportDateRangeActive(filter) || isReportDateRangeInvalid(filter)) return null;
  const basis =
    TASK_DATE_BASIS_OPTIONS.find((option) => option.value === filter.dateBasis)?.label ??
    filter.dateBasis;
  const { startDate, endDate } = filter;
  if (startDate && endDate) {
    return `${basis}: ${formatCalendarDate(startDate)} – ${formatCalendarDate(endDate)}`;
  }
  if (startDate) return `${basis}: from ${formatCalendarDate(startDate)}`;
  if (endDate) return `${basis}: until ${formatCalendarDate(endDate)}`;
  return null;
}
