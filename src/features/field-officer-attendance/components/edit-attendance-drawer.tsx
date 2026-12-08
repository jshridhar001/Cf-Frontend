import { useIsMutating } from '@tanstack/react-query';
import type { FieldOfficerAttendance } from '@/features/field-officer-attendance/types';
import { MasterFormDrawer } from '@/features/master/components/master-form-drawer';
import { AttendanceForm } from './attendance-form';

interface EditAttendanceDrawerProps {
  attendance: FieldOfficerAttendance | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditAttendanceDrawer({
  attendance,
  open,
  onOpenChange,
}: EditAttendanceDrawerProps) {
  const isUpdating = useIsMutating({ mutationKey: ['field-officer-attendance', 'update'] }) > 0;

  return (
    <MasterFormDrawer
      open={open}
      onOpenChange={onOpenChange}
      title="Edit attendance"
      description="Update times, optional visited fields, or remarks for this day."
      isMutating={isUpdating}
    >
      {open && attendance ? (
        <AttendanceForm
          key={attendance.id}
          mode="edit"
          attendance={attendance}
          onSuccess={() => onOpenChange(false)}
          onCancel={() => onOpenChange(false)}
        />
      ) : null}
    </MasterFormDrawer>
  );
}
