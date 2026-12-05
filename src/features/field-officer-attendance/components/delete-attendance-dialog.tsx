import { useDeleteAttendance } from '@/features/field-officer-attendance/api/use-delete-attendance';
import { formatAttendanceDate } from '@/features/field-officer-attendance/lib/format-attendance';
import type { FieldOfficerAttendance } from '@/features/field-officer-attendance/types';
import { MasterConfirmDialog } from '@/features/master/components/master-confirm-dialog';

interface DeleteAttendanceDialogProps {
  attendance: FieldOfficerAttendance | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeleteAttendanceDialog({
  attendance,
  open,
  onOpenChange,
}: DeleteAttendanceDialogProps) {
  const { mutateAsync: deleteAttendance, isPending } = useDeleteAttendance();

  return (
    <MasterConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Delete attendance?"
      description={
        attendance
          ? `This will permanently delete the attendance for ${attendance.officer.name} on ${formatAttendanceDate(attendance.attendanceDate)}. This cannot be undone.`
          : 'This will permanently delete this attendance record. This cannot be undone.'
      }
      isPending={isPending}
      confirmLabel="Delete"
      confirmDisabled={!attendance}
      onConfirm={() => {
        if (!attendance) return;
        void deleteAttendance(attendance.id)
          .then(() => {
            onOpenChange(false);
          })
          .catch(() => undefined);
      }}
    />
  );
}
