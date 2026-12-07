import type { DailyReportCounts } from '@/features/field-officer-monitor/daily-report/types';

export function formatAcres(acres: string) {
  const parsed = Number(acres);
  if (Number.isNaN(parsed)) return acres;
  return parsed.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 3,
  });
}

export function formatCount(value: number) {
  return value.toLocaleString('en-IN');
}

export function emptyCounts(): DailyReportCounts {
  return {
    plantation: 0,
    irrigation: 0,
    rouging: 0,
    dehaulming: 0,
    stripTest: 0,
    fieldVisit: 0,
    total: 0,
  };
}

export function countLabel(count: number, singular: string, plural: string) {
  return `${formatCount(count)} ${count === 1 ? singular : plural}`;
}
