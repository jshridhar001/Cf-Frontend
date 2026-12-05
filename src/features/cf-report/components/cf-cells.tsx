import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { formatEnumLabel } from '@/features/cf-report/lib/format-cf-report';
import { formatUpTo2Decimals } from '@/lib/format-number';
import { cn } from '@/lib/utils';

export function EmptyValue() {
  return <span className="text-muted-foreground">—</span>;
}

export function Text({
  value,
  className,
}: {
  value: string | null | undefined;
  className?: string;
}) {
  if (value == null || value === '') return <EmptyValue />;
  return <span className={className}>{value}</span>;
}

export function Num({ value }: { value: number | string | null | undefined }) {
  if (value == null || value === '') return <EmptyValue />;
  return <span className="tabular-nums">{formatUpTo2Decimals(value)}</span>;
}

export function Muted({ children }: { children: ReactNode }) {
  return <span className="text-sm text-muted-foreground">{children}</span>;
}

function statusClass(status: string) {
  switch (status) {
    case 'APPROVED':
    case 'DELIVERED':
    case 'RECEIVED':
    case 'ACTIVE':
    case 'DONE':
    case 'COMPLETED':
      return 'border-primary/25 bg-primary/10 text-primary';
    case 'REJECTED':
    case 'VOID':
    case 'INACTIVE':
    case 'OVERDUE':
      return 'border-destructive/25 bg-destructive/10 text-destructive';
    default:
      return 'border-border bg-muted text-muted-foreground';
  }
}

export function StatusBadge({
  status,
  className,
}: {
  status: string | null | undefined;
  className?: string;
}) {
  if (!status) return <EmptyValue />;
  return (
    <Badge variant="outline" className={cn(statusClass(status), className)}>
      {formatEnumLabel(status)}
    </Badge>
  );
}
