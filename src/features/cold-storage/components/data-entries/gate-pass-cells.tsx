import { Badge } from '@/components/ui/badge';
import { formatGatePassStatus } from '@/features/cold-storage/lib/format-cold-storage';
import type { ColdStorageGatePassStatus } from '@/features/cold-storage/types';

export function GatePassStatusBadge({ status }: { status: ColdStorageGatePassStatus }) {
  return (
    <Badge
      variant="outline"
      className={
        status === 'ACTIVE'
          ? 'border-primary/25 bg-primary/10 text-primary'
          : 'border-border bg-muted text-muted-foreground'
      }
    >
      {formatGatePassStatus(status)}
    </Badge>
  );
}
