import { createFileRoute, redirect } from '@tanstack/react-router';
import { isFieldOfficerRole } from '@/features/auth/lib/authorization';
import { attendancesQueryOptions } from '@/features/field-officer-attendance/api/use-attendances';
import { AttendancePage } from '@/features/field-officer-attendance/components/AttendancePage';
import { fieldMasterQueryOptions } from '@/features/field-operations/fields/api/use-field-master';
import { masterCreateSearchSchema } from '@/features/master/lib/create-search';

export const Route = createFileRoute('/_authenticated/field_officer_attendance')({
  validateSearch: masterCreateSearchSchema,
  beforeLoad: ({ context }) => {
    if (!isFieldOfficerRole(context.me?.user.role)) {
      throw redirect({ to: '/dashboard' });
    }
  },
  loader: ({ context }) => {
    const officerId = context.me?.user.id;
    void context.queryClient.prefetchQuery(
      attendancesQueryOptions(officerId ? { officerId } : undefined),
    );
    void context.queryClient.prefetchQuery(fieldMasterQueryOptions());
  },
  component: FieldOfficerAttendanceRoute,
});

function FieldOfficerAttendanceRoute() {
  const { create } = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <AttendancePage
      createOpen={create}
      onCreateOpenChange={(open) => {
        void navigate({
          search: open ? { create: true } : {},
          replace: true,
        });
      }}
    />
  );
}
