export const fieldOfficerDashboardKeys = {
  all: ['field-officer-dashboard'] as const,
  farmers: () => [...fieldOfficerDashboardKeys.all, 'farmers'] as const,
  summary: () => [...fieldOfficerDashboardKeys.all, 'summary'] as const,
};
