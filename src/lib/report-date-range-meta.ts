import type {
  ReportDateBasisOption,
  ReportDateRangeFilter,
} from '@/lib/report-date-range';

export type ReportDateRangeTableMeta = {
  dateRangeFilter: ReportDateRangeFilter;
  setDateRangeFilter: (next: ReportDateRangeFilter) => void;
  dateBasisOptions?: ReadonlyArray<ReportDateBasisOption>;
  showBasisSelect?: boolean;
};

export function getReportDateRangeMeta(
  meta: unknown,
): ReportDateRangeTableMeta | undefined {
  if (!meta || typeof meta !== 'object') return undefined;
  const candidate = meta as Partial<ReportDateRangeTableMeta>;
  if (
    !candidate.dateRangeFilter ||
    typeof candidate.setDateRangeFilter !== 'function'
  ) {
    return undefined;
  }
  return candidate as ReportDateRangeTableMeta;
}
