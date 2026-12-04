import { Badge } from '@/components/ui/badge';
import { formatFieldTaskStatus } from '@/features/field-operations/field-task/lib/format-field-task';
import type { FieldTaskStatus } from '@/features/field-operations/field-task/types';

function statusBadgeClass(status: FieldTaskStatus) {
  if (status === 'DONE') return 'border-primary/25 bg-primary/10 text-primary';
  if (status === 'CANCELLED') return 'border-destructive/25 bg-destructive/10 text-destructive';
  if (status === 'IN_PROGRESS') return 'border-border bg-secondary text-secondary-foreground';
  return 'border-border bg-muted text-muted-foreground';
}

export function FieldTaskStatusBadge({ status }: { status: FieldTaskStatus }) {
  return (
    <Badge variant="outline" className={statusBadgeClass(status)}>
      {formatFieldTaskStatus(status)}
    </Badge>
  );
}
