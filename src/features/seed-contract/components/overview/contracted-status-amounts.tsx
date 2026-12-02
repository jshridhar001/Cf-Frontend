import {
  CONTRACTED_AREA_STATUS_ORDER,
  type ContractedQuantity,
  type ContractedStatusSplit,
} from '@/features/seed-contract/lib/contracted-area';
import { formatSeedContractStatus } from '@/features/seed-contract/lib/format-seed-contract';
import type { SeedContractStatus } from '@/features/seed-contract/types';

export function formatContractedAmount(quantity: ContractedQuantity, unit: 'acres' | 'bags') {
  return unit === 'acres' ? quantity.acres : String(quantity.bags);
}

function statusTextClass(status: SeedContractStatus) {
  if (status === 'APPROVED') return 'text-primary';
  if (status === 'REJECTED') return 'text-destructive';
  return 'text-muted-foreground';
}

function statusAmount(
  byStatus: ContractedStatusSplit,
  unit: 'acres' | 'bags',
  status: (typeof CONTRACTED_AREA_STATUS_ORDER)[number],
) {
  return (
    <span className={statusTextClass(status)}>
      {formatSeedContractStatus(status)} {formatContractedAmount(byStatus[status], unit)}
    </span>
  );
}

export function ContractedStatusAmounts({
  byStatus,
  unit,
  layout = 'inline',
}: {
  byStatus: ContractedStatusSplit;
  unit: 'acres' | 'bags';
  layout?: 'inline' | 'stack';
}) {
  if (layout === 'stack') {
    return (
      <ul className="flex flex-col gap-1 text-sm">
        {CONTRACTED_AREA_STATUS_ORDER.map((status) => (
          <li key={status}>{statusAmount(byStatus, unit, status)}</li>
        ))}
      </ul>
    );
  }

  return (
    <p className="text-sm">
      {CONTRACTED_AREA_STATUS_ORDER.map((status, index) => (
        <span key={status}>
          {index > 0 ? <span className="text-muted-foreground"> · </span> : null}
          {statusAmount(byStatus, unit, status)}
        </span>
      ))}
    </p>
  );
}
