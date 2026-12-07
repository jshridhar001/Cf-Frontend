export type ReportDateBasis = 'createdAt' | 'activityDate';

export type ReportDateRangeFilter = {
  startDate?: string;
  endDate?: string;
  dateBasis: ReportDateBasis;
};

export type ReportDateBasisOption = {
  value: ReportDateBasis;
  label: string;
};

export const DEFAULT_REPORT_DATE_RANGE: ReportDateRangeFilter = {
  dateBasis: 'createdAt',
};

export const DEFAULT_DATE_BASIS_OPTIONS: ReadonlyArray<ReportDateBasisOption> = [
  { value: 'createdAt', label: 'system_entry_date' },
  { value: 'activityDate', label: 'Activity date' },
];

export function isReportDateRangeActive(filter: ReportDateRangeFilter) {
  return Boolean(filter.startDate || filter.endDate);
}

export function isReportDateRangeInvalid(
  filter: Pick<ReportDateRangeFilter, 'startDate' | 'endDate'>,
) {
  const { startDate, endDate } = filter;
  return Boolean(startDate && endDate && endDate < startDate);
}

export function isReportDateRangeDefault(
  filter: ReportDateRangeFilter,
  defaultBasis: ReportDateBasis = 'createdAt',
) {
  return !filter.startDate && !filter.endDate && filter.dateBasis === defaultBasis;
}

/** Calendar day `YYYY-MM-DD` from an ISO timestamp or date-only string. */
export function toCalendarDateKey(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return trimmed.slice(0, 10);
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isDateInRange(
  value: string | null | undefined,
  filter: Pick<ReportDateRangeFilter, 'startDate' | 'endDate'>,
) {
  if (!filter.startDate && !filter.endDate) return true;
  const key = toCalendarDateKey(value);
  if (!key) return false;
  if (filter.startDate && key < filter.startDate) return false;
  if (filter.endDate && key > filter.endDate) return false;
  return true;
}

export type ReportDateAccessors<T> = {
  createdAt: (row: T) => string | null | undefined;
  activityDate: (row: T) => string | null | undefined;
};

export function applyReportDateRange<T>(
  rows: T[],
  filter: ReportDateRangeFilter,
  accessors: ReportDateAccessors<T>,
): T[] {
  if (!isReportDateRangeActive(filter)) return rows;
  if (isReportDateRangeInvalid(filter)) return rows;

  const pick =
    filter.dateBasis === 'activityDate' ? accessors.activityDate : accessors.createdAt;

  return rows.filter((row) => isDateInRange(pick(row), filter));
}
