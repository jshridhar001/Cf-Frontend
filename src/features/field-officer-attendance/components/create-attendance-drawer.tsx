import { useIsMutating } from '@tanstack/react-query';
import { MasterFormDrawer } from '@/features/master/components/master-form-drawer';
import { AttendanceForm } from './attendance-form';

interface CreateAttendanceDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateAttendanceDrawer({ open, onOpenChange }: CreateAttendanceDrawerProps) {
  const isCreating = useIsMutating({ mutationKey: ['field-officer-attendance', 'create'] }) > 0;

  return (
    <MasterFormDrawer
      open={open}
      onOpenChange={onOpenChange}
      title="Log attendance"
      description="Record start and end times, optional fields visited, and remarks for the day."
      isMutating={isCreating}
    >
      {open ? (
        <AttendanceForm
          mode="create"
          onSuccess={() => onOpenChange(false)}
          onCancel={() => onOpenChange(false)}
        />
      ) : null}
    </MasterFormDrawer>
  );
}
