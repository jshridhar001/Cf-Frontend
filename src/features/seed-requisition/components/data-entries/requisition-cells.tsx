import { Badge } from '@/components/ui/badge';
import { SeedContractStatusBadge } from '@/features/seed-contract/components/data-entries/contract-cells';
import type { SeedContractStatus } from '@/features/seed-contract/types';
import { NOT_REQUESTED_STATUS } from '@/features/seed-requisition/lib/contract-request-rows';

export function RequestStatusBadge({
  status,
}: {
  status: SeedContractStatus | typeof NOT_REQUESTED_STATUS;
}) {
  if (status === NOT_REQUESTED_STATUS) {
    return (
      <Badge variant="outline" className="border-border bg-muted text-muted-foreground">
        Not requested
      </Badge>
    );
  }

  return <SeedContractStatusBadge status={status} />;
}

export function RequisitionRemarks({
  contractRemarks,
  rejectionRemarks,
}: {
  contractRemarks: string | null;
  rejectionRemarks: string | null;
}) {
  if (!rejectionRemarks && !contractRemarks) {
    return <span className="text-muted-foreground">—</span>;
  }

  return (
    <div className="flex flex-col gap-1 text-sm text-muted-foreground">
      {rejectionRemarks ? (
        <span>
          <span className="font-medium text-destructive">Rejected:</span> {rejectionRemarks}
        </span>
      ) : null}
      {contractRemarks ? (
        <span>
          <span className="font-medium text-foreground">Contract:</span> {contractRemarks}
        </span>
      ) : null}
    </div>
  );
}
