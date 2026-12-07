export const fieldOfficerMonitorKeys = {
  all: ['field-officer-monitor'] as const,
  roster: () => [...fieldOfficerMonitorKeys.all, 'roster'] as const,
  officer: (officerId: string) => [...fieldOfficerMonitorKeys.all, 'officer', officerId] as const,
  farmers: (officerId: string) => [...fieldOfficerMonitorKeys.all, 'farmers', officerId] as const,
  summary: (officerId: string) => [...fieldOfficerMonitorKeys.all, 'summary', officerId] as const,
};
