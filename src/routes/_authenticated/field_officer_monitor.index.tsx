import { createFileRoute } from '@tanstack/react-router';
import { monitorRosterQueryOptions } from '@/features/field-officer-monitor/api/use-roster';
import { FieldOfficerMonitorRosterPage } from '@/features/field-officer-monitor/components/roster-page';

export const Route = createFileRoute('/_authenticated/field_officer_monitor/')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(monitorRosterQueryOptions());
  },
  component: FieldOfficerMonitorRosterPage,
});
