import { createFileRoute } from '@tanstack/react-router';
import { monitorOfficerQueryOptions } from '@/features/field-officer-monitor/api/use-monitor-officer';
import { OfficerMonitorPage } from '@/features/field-officer-monitor/components/officer-monitor-page';

export const Route = createFileRoute('/_authenticated/field_officer_monitor/$officerId')({
  loader: ({ context, params }) => {
    void context.queryClient.prefetchQuery(monitorOfficerQueryOptions(params.officerId));
  },
  component: OfficerMonitorLayout,
});

function OfficerMonitorLayout() {
  const { officerId } = Route.useParams();
  return <OfficerMonitorPage officerId={officerId} />;
}
