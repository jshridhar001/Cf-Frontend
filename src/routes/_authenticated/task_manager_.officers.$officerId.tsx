import { createFileRoute, redirect } from '@tanstack/react-router';
import { isFieldOfficerRole } from '@/features/auth/lib/authorization';
import { OfficerTimelinePage } from '@/features/task-manager/components/officer-timeline-page';

export const Route = createFileRoute('/_authenticated/task_manager_/officers/$officerId')({
  beforeLoad: ({ context, params }) => {
    const user = context.me?.user;
    if (isFieldOfficerRole(user?.role) && user?.id && params.officerId !== user.id) {
      throw redirect({
        to: '/task_manager/officers/$officerId',
        params: { officerId: user.id },
      });
    }
  },
  component: OfficerTimelineRoute,
});

function OfficerTimelineRoute() {
  const { officerId } = Route.useParams();
  return <OfficerTimelinePage officerId={officerId} />;
}
