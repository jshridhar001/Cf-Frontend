import { addDays } from 'date-fns';
import { formatDateOnlyString } from '@/components/ui/date-picker';
import type { TaskPulse } from '@/features/field-officer-monitor/types';
import type { FieldTask } from '@/features/field-operations/field-task/types';
import { isOverdue, localToday } from '@/features/task-manager/lib/task-view';

const DUE_SOON_DAYS = 7;

export function buildTaskPulse(tasks: FieldTask[], today = localToday()): TaskPulse {
  const dueSoonLimit = formatDateOnlyString(addDays(new Date(`${today}T00:00:00`), DUE_SOON_DAYS));

  const pulse: TaskPulse = {
    pending: 0,
    dueSoon: 0,
    overdue: 0,
    inProgress: 0,
    done: 0,
    total: tasks.length,
  };

  for (const task of tasks) {
    if (task.status === 'DONE') {
      pulse.done += 1;
      continue;
    }
    if (task.status === 'CANCELLED') continue;

    if (task.status === 'IN_PROGRESS') {
      pulse.inProgress += 1;
    }

    if (isOverdue(task, today)) {
      pulse.overdue += 1;
      continue;
    }

    if (task.status === 'PENDING' || task.status === 'IN_PROGRESS') {
      pulse.pending += 1;
      if (task.dueDate <= dueSoonLimit) {
        pulse.dueSoon += 1;
      }
    }
  }

  return pulse;
}
