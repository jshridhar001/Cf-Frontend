import { createActivityReportColumnPreferences } from '@/features/field-operations/lib/report/report-column-preferences';

export const stripTestPreReportColumnPreferences = createActivityReportColumnPreferences(
  'strip-test-pre-report-table-columns.v1',
);

export const stripTestPostReportColumnPreferences = createActivityReportColumnPreferences(
  'strip-test-post-report-table-columns.v1',
);
