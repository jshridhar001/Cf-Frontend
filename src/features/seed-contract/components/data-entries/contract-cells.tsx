import { SquarePenIcon, Trash2Icon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  formatContractDate,
  formatSeedContractStatus,
} from '@/features/seed-contract/lib/format-seed-contract';
import type {
  SeedContract,
  SeedContractRequisition,
  SeedContractStatus,
} from '@/features/seed-contract/types';

function statusBadgeClass(status: SeedContractStatus) {
  if (status === 'APPROVED') return 'border-primary/25 bg-primary/10 text-primary';
  if (status === 'REJECTED') return 'border-destructive/25 bg-destructive/10 text-destructive';
  return 'border-border bg-muted text-muted-foreground';
}

export function SeedContractStatusBadge({ status }: { status: SeedContractStatus }) {
  return (
    <Badge variant="outline" className={statusBadgeClass(status)}>
      {formatSeedContractStatus(status)}
    </Badge>
  );
}

function requisitionQuantity(requisition: SeedContractRequisition) {
  if (requisition.bags != null) return `${requisition.bags} bags`;
  if (requisition.acres != null) return `${requisition.acres} acres`;
  return null;
}

export function RequisitionLine({
  requisition,
  onEdit,
  onDelete,
}: {
  requisition: SeedContractRequisition | null;
  onEdit?: (requisition: SeedContractRequisition) => void;
  onDelete?: (requisition: SeedContractRequisition) => void;
}) {
  if (!requisition) {
    return <span className="text-muted-foreground">—</span>;
  }

  const label = [requisitionQuantity(requisition), formatContractDate(requisition.deliveryDate)]
    .filter(Boolean)
    .join(' · ');
  const showActions = Boolean(onEdit || onDelete);

  return (
    <div className="flex items-start justify-between gap-2">
      <div className="flex min-w-0 flex-col items-start gap-1">
        <span className="text-sm text-muted-foreground">{label}</span>
        <SeedContractStatusBadge status={requisition.status} />
      </div>
      {showActions ? (
        <div className="flex shrink-0 items-center gap-0.5">
          {onEdit ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="size-8 min-h-11 min-w-11 md:min-h-8 md:min-w-8"
              aria-label="Edit delivery"
              onClick={() => onEdit(requisition)}
            >
              <SquarePenIcon />
            </Button>
          ) : null}
          {onDelete ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="size-8 min-h-11 min-w-11 text-destructive hover:bg-destructive/10 hover:text-destructive md:min-h-8 md:min-w-8"
              aria-label="Delete delivery"
              onClick={() => onDelete(requisition)}
            >
              <Trash2Icon />
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function RequisitionDetails({
  requisitions,
  onEdit,
  onDelete,
}: {
  requisitions: SeedContractRequisition[];
  onEdit?: (requisition: SeedContractRequisition) => void;
  onDelete?: (requisition: SeedContractRequisition) => void;
}) {
  if (requisitions.length === 0) {
    return <RequisitionLine requisition={null} />;
  }

  return (
    <ul className="flex flex-col gap-2">
      {requisitions.map((requisition) => (
        <li key={requisition.id}>
          <RequisitionLine requisition={requisition} onEdit={onEdit} onDelete={onDelete} />
        </li>
      ))}
    </ul>
  );
}

export function ContractLinks({
  contract,
}: {
  contract: Pick<SeedContract, 'engContractUrl' | 'hindiContractUrl'>;
}) {
  if (!contract.engContractUrl && !contract.hindiContractUrl) {
    return <span className="text-muted-foreground">—</span>;
  }

  return (
    <div className="flex gap-3">
      {contract.engContractUrl ? (
        <a
          href={contract.engContractUrl}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-primary underline underline-offset-4"
        >
          Eng
        </a>
      ) : null}
      {contract.hindiContractUrl ? (
        <a
          href={contract.hindiContractUrl}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-primary underline underline-offset-4"
        >
          Hindi
        </a>
      ) : null}
    </div>
  );
}
