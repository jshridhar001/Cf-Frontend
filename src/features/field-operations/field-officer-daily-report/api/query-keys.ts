import type { DailyReportParams } from '@/features/field-operations/field-officer-daily-report/types';

export const dailyReportKeys = {
  all: ['field-operations', 'field-officer-daily-report'] as const,
  list: (params: DailyReportParams) => [...dailyReportKeys.all, 'list', params] as const,
};
