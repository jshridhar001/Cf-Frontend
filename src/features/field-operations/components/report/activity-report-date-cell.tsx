import { formatActivityReportDate } from '@/features/field-operations/lib/report/format-report-date';

export function ActivityReportDateCell({ value }: { value: string | null | undefined }) {
  const formatted = formatActivityReportDate(value);
  if (!formatted) {
    return <span className="text-muted-foreground">—</span>;
  }
  return <span className="whitespace-nowrap text-sm text-muted-foreground">{formatted}</span>;
}
