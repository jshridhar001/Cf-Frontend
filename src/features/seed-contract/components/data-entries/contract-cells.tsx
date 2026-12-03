import { Badge } from '@/components/ui/badge';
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

export function RequisitionLine({ requisition }: { requisition: SeedContractRequisition | null }) {
  if (!requisition) {
    return <span className="text-muted-foreground">—</span>;
  }

  const label = [requisitionQuantity(requisition), formatContractDate(requisition.deliveryDate)]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="flex flex-col items-start gap-1">
      <span className="text-sm text-muted-foreground">{label}</span>
      <SeedContractStatusBadge status={requisition.status} />
    </div>
  );
}

export function RequisitionDetails({ requisitions }: { requisitions: SeedContractRequisition[] }) {
  if (requisitions.length === 0) {
    return <RequisitionLine requisition={null} />;
  }

  return (
    <ul className="flex flex-col gap-2">
      {requisitions.map((requisition) => (
        <li key={requisition.id}>
          <RequisitionLine requisition={requisition} />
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
