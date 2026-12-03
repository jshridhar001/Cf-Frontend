import { endOfMonth, format, parseISO, startOfMonth } from 'date-fns';
import type {
  DailyReportActivityType,
  DailyReportCountKey,
  DailyReportDateBasis,
  DailyReportEntry,
  DailyReportParams,
} from '@/features/field-operations/field-officer-daily-report/types';

export const DEFAULT_TIMEZONE = 'Asia/Kolkata';

export const DATE_BASIS_OPTIONS: ReadonlyArray<{ value: DailyReportDateBasis; label: string }> = [
  { value: 'createdAt', label: 'Date recorded' },
  { value: 'activityDate', label: 'Activity date' },
];

export const COUNT_COLUMNS: ReadonlyArray<{ key: DailyReportCountKey; label: string }> = [
  { key: 'plantation', label: 'Plantation' },
  { key: 'irrigation', label: 'Irrigation' },
  { key: 'rouging', label: 'Rouging' },
  { key: 'dehaulming', label: 'Dehaulming' },
  { key: 'stripTest', label: 'Strip test' },
  { key: 'fieldVisit', label: 'Field visit' },
];

const ACTIVITY_TYPE_LABELS: Record<DailyReportActivityType, string> = {
  PLANTATION: 'Plantation',
  IRRIGATION: 'Irrigation',
  ROUGING: 'Rouging',
  DEHAULMING: 'Dehaulming',
  STRIP_TEST: 'Strip test',
  FIELD_VISIT: 'Field visit',
};

export function formatActivityType(type: DailyReportActivityType) {
  return ACTIVITY_TYPE_LABELS[type] ?? type;
}

function humanize(value: string) {
  return value
    .toLowerCase()
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((word, index) => (index === 0 ? word.charAt(0).toUpperCase() + word.slice(1) : word))
    .join(' ');
}

function textOf(value: unknown): string | null {
  if (typeof value === 'string' && value.trim() !== '') return value;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return null;
}

/** Short, type-specific summary of `entry.details`, or null when there is nothing to show. */
export function formatEntryDetails(entry: Pick<DailyReportEntry, 'activityType' | 'details'>) {
  const details = entry.details;
  if (!details) return null;

  const parts: string[] = [];

  switch (entry.activityType) {
    case 'PLANTATION': {
      const acres = textOf(details.acresPlanted);
      const bags = textOf(details.bagCount);
      if (acres) parts.push(`${acres} ac planted`);
      if (bags) parts.push(`${bags} bags`);
      break;
    }
    case 'IRRIGATION': {
      const cycle = textOf(details.cycleNumber);
      if (cycle) parts.push(`Cycle ${cycle}`);
      break;
    }
    case 'STRIP_TEST': {
      const type = textOf(details.type);
      const group = textOf(details.group);
      if (type) parts.push(humanize(type));
      if (group) parts.push(`Group ${group}`);
      break;
    }
    default:
      break;
  }

  return parts.length > 0 ? parts.join(' · ') : null;
}

/** Formats a `YYYY-MM-DD` string as `d MMM yyyy`. */
export function formatReportDate(value: string | null | undefined) {
  if (!value) return null;
  const date = parseISO(value.slice(0, 10));
  if (Number.isNaN(date.getTime())) return value;
  return format(date, 'd MMM yyyy');
}

export function formatRecordedAt(value: string, timezone: string = DEFAULT_TIMEZONE) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
      timeZone: timezone,
    }).format(date);
  } catch {
    return format(date, 'd MMM, h:mm a');
  }
}

export type DailyReportSearch = {
  startDate?: string;
  endDate?: string;
  allTime?: boolean;
  dateBasis?: DailyReportDateBasis;
  officerId?: string;
};

export type ResolvedDailyReportFilters = {
  startDate: string | undefined;
  endDate: string | undefined;
  dateBasis: DailyReportDateBasis;
  officerId: string | undefined;
};

const DATE_ONLY = 'yyyy-MM-dd';

/**
 * Applies defaults to URL search state. With no date range and no explicit all-time
 * flag, the current month is used so the unpaginated payload stays bounded.
 */
export function resolveFilters(
  search: DailyReportSearch,
  now: Date = new Date(),
): ResolvedDailyReportFilters {
  const hasRange = search.startDate !== undefined || search.endDate !== undefined;
  const useDefaultMonth = !hasRange && !search.allTime;

  return {
    startDate: useDefaultMonth ? format(startOfMonth(now), DATE_ONLY) : search.startDate,
    endDate: useDefaultMonth ? format(endOfMonth(now), DATE_ONLY) : search.endDate,
    dateBasis: search.dateBasis ?? 'createdAt',
    officerId: search.officerId,
  };
}

/** True when `endDate` is set and falls before `startDate` (the API answers 400). */
export function isRangeInvalid(filters: Pick<ResolvedDailyReportFilters, 'startDate' | 'endDate'>) {
  const { startDate, endDate } = filters;
  return Boolean(startDate && endDate && endDate < startDate);
}

/** Query params for the API. `timezone` is omitted for `activityDate`, where it is ignored. */
export function toApiParams(filters: ResolvedDailyReportFilters): DailyReportParams {
  const params: DailyReportParams = { dateBasis: filters.dateBasis };
  if (filters.startDate) params.startDate = filters.startDate;
  if (filters.endDate) params.endDate = filters.endDate;
  if (filters.officerId) params.officerId = filters.officerId;
  if (filters.dateBasis === 'createdAt') params.timezone = DEFAULT_TIMEZONE;
  return params;
}

/** Inverse of `resolveFilters`: URL search state with defaults omitted. */
export function toSearch(filters: ResolvedDailyReportFilters): DailyReportSearch {
  const search: DailyReportSearch = {};
  if (filters.startDate) search.startDate = filters.startDate;
  if (filters.endDate) search.endDate = filters.endDate;
  if (!filters.startDate && !filters.endDate) search.allTime = true;
  if (filters.dateBasis !== 'createdAt') search.dateBasis = filters.dateBasis;
  if (filters.officerId) search.officerId = filters.officerId;
  return search;
}
