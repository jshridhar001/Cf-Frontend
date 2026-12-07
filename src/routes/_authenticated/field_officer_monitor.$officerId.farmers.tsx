import { createFileRoute } from '@tanstack/react-router';
import { FarmersTab } from '@/features/field-officer-monitor/components/farmers-tab';

export const Route = createFileRoute('/_authenticated/field_officer_monitor/$officerId/farmers')({
  component: FarmersRoute,
});

function FarmersRoute() {
  const { officerId } = Route.useParams();
  return <FarmersTab officerId={officerId} />;
}
