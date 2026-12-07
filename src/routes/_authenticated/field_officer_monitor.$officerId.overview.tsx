import { createFileRoute } from '@tanstack/react-router';
import { OverviewTab } from '@/features/field-officer-monitor/components/overview-tab';

export const Route = createFileRoute('/_authenticated/field_officer_monitor/$officerId/overview')({
  component: OverviewRoute,
});

function OverviewRoute() {
  const { officerId } = Route.useParams();
  return <OverviewTab officerId={officerId} />;
}
