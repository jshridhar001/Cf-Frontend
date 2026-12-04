import { format, parseISO } from 'date-fns';
import type { FieldTaskStatus } from '@/features/field-operations/field-task/types';

export function formatFieldTaskDate(value: string | null) {
  if (!value) return null;
  const date = parseISO(value.slice(0, 10));
  if (Number.isNaN(date.getTime())) return value;
  return format(date, 'd MMM yyyy');
}

const STATUS_LABELS: Record<FieldTaskStatus, string> = {
  PENDING: 'Pending',
  IN_PROGRESS: 'In progress',
  DONE: 'Done',
  CANCELLED: 'Cancelled',
};

export function formatFieldTaskStatus(status: FieldTaskStatus) {
  return STATUS_LABELS[status] ?? status;
}
