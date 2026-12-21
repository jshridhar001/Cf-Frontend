import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DatePickerInput,
  formatDateOnlyString,
  parseDateOnlyString,
} from '@/components/ui/date-picker';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { OfficerCombobox } from '@/features/farmer-profile/fields/components/officer-combobox';
import type { FieldTask } from '@/features/field-operations/field-task/types';
import { useUpdateFieldTask } from '@/features/task-manager/api/use-update-field-task';

export function isEditableTask(task: Pick<FieldTask, 'status'>) {
  return task.status === 'PENDING' || task.status === 'IN_PROGRESS';
}

export function EditTaskDialog({
  task,
  onOpenChange,
}: {
  task: FieldTask | null;
  onOpenChange: (open: boolean) => void;
}) {
  const updateTask = useUpdateFieldTask();
  const [dueDate, setDueDate] = useState('');
  const [officerId, setOfficerId] = useState('');

  useEffect(() => {
    setDueDate(task?.dueDate ?? '');
    setOfficerId(task?.assignedOfficerId ?? '');
  }, [task]);

  const dueChanged = Boolean(task && dueDate && dueDate !== task.dueDate);
  const officerChanged = Boolean(task && officerId && officerId !== task.assignedOfficerId);

  async function handleSave() {
    if (!task || (!dueChanged && !officerChanged)) return;
    try {
      await updateTask.mutateAsync({
        id: task.id,
        ...(dueChanged ? { dueDate } : {}),
        ...(officerChanged ? { assignedOfficerId: officerId } : {}),
      });
      onOpenChange(false);
    } catch {
      // Error toast is handled by the mutation.
    }
  }

  return (
    <Dialog open={task !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit task</DialogTitle>
          <DialogDescription>
            {task ? `${task.name} · ${task.field.name} (${task.field.farmer.name})` : null}
          </DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel htmlFor="edit-task-due-date">Due date</FieldLabel>
          <DatePickerInput
            id="edit-task-due-date"
            placeholder="Select date"
            value={dueDate ? parseDateOnlyString(dueDate) : undefined}
            onChange={(date) => setDueDate(date ? formatDateOnlyString(date) : '')}
            disabled={updateTask.isPending}
          />
          <FieldDescription>The task window moves by the same number of days.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="edit-task-officer">Field officer</FieldLabel>
          <OfficerCombobox
            id="edit-task-officer"
            value={officerId}
            onValueChange={setOfficerId}
            current={task?.assignedOfficer ?? null}
            disabled={updateTask.isPending}
          />
        </Field>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => void handleSave()}
            disabled={(!dueChanged && !officerChanged) || updateTask.isPending}
          >
            {updateTask.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
