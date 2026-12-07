import { createFileRoute } from '@tanstack/react-router';
import { AttendanceTab } from '@/features/field-officer-monitor/components/attendance-tab';

export const Route = createFileRoute('/_authenticated/field_officer_monitor/$officerId/attendance')(
  {
    component: AttendanceRoute,
  },
);

function AttendanceRoute() {
  const { officerId } = Route.useParams();
  return <AttendanceTab officerId={officerId} />;
}
