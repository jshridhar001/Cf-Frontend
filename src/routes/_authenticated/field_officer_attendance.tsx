import { createFileRoute } from '@tanstack/react-router';
import { attendancesQueryOptions } from '@/features/field-officer-attendance/api/use-attendances';
import { AttendancePage } from '@/features/field-officer-attendance/components/AttendancePage';
import { fieldMasterQueryOptions } from '@/features/field-operations/fields/api/use-field-master';
import { masterCreateSearchSchema } from '@/features/master/lib/create-search';

export const Route = createFileRoute('/_authenticated/field_officer_attendance')({
  validateSearch: masterCreateSearchSchema,
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(attendancesQueryOptions());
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
