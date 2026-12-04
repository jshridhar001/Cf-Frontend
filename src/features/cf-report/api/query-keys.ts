export const cfReportKeys = {
  all: ['cf-report'] as const,
  masterReport: () => [...cfReportKeys.all, 'master-report'] as const,
};
