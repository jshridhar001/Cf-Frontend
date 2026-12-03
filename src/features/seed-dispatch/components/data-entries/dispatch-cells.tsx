import { Badge } from '@/components/ui/badge';
import {
  formatContractedQuantity,
  formatDispatchQuantity,
  formatDispatchStatus,
  formatDispatchStopStatus,
} from '@/features/seed-dispatch/lib/format-seed-dispatch';
import type {
  SeedDispatchSizeLine,
  SeedDispatchStatus,
  SeedDispatchStop,
  SeedDispatchStopStatus,
} from '@/features/seed-dispatch/types';

function dispatchStatusClass(status: SeedDispatchStatus) {
  if (status === 'DELIVERED') return 'border-primary/25 bg-primary/10 text-primary';
  if (status === 'IN_TRANSIT') return 'border-border bg-muted text-foreground';
  return 'border-border bg-muted text-muted-foreground';
}

function stopStatusClass(status: SeedDispatchStopStatus) {
  if (status === 'RECEIVED') return 'border-primary/25 bg-primary/10 text-primary';
  return 'border-border bg-muted text-muted-foreground';
}

export function SeedDispatchStatusBadge({ status }: { status: SeedDispatchStatus }) {
  return (
    <Badge variant="outline" className={dispatchStatusClass(status)}>
      {formatDispatchStatus(status)}
    </Badge>
  );
}

export function SeedDispatchStopStatusBadge({ status }: { status: SeedDispatchStopStatus }) {
  return (
    <Badge variant="outline" className={stopStatusClass(status)}>
      {formatDispatchStopStatus(status)}
    </Badge>
  );
}

function EmptyQuantity() {
  return <span className="text-muted-foreground">—</span>;
}

export function LotFarmer({ stop }: { stop: SeedDispatchStop | null }) {
  if (!stop) return <EmptyQuantity />;

  const { contract } = stop;
  const detail = contract.farmer.family?.name ?? null;

  return (
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <div className="font-medium">{contract.farmer.name}</div>
        {detail ? <div className="text-sm text-muted-foreground">{detail}</div> : null}
      </div>
      <SeedDispatchStopStatusBadge status={stop.status} />
    </div>
  );
}

export function LotQuantity({ value }: { value: string | null }) {
  if (!value) return <EmptyQuantity />;
  return <span className="tabular-nums">{value}</span>;
}

export function LotText({ value }: { value: string | null }) {
  if (!value) return <EmptyQuantity />;
  return <span>{value}</span>;
}

export function lotStation(stop: SeedDispatchStop | null) {
  return stop?.contract.farmer.station.name ?? null;
}

export function lotVariety(stop: SeedDispatchStop | null) {
  return stop?.contract.variety.name ?? null;
}

export function lotSize(line: SeedDispatchSizeLine | null) {
  return line?.size.name ?? null;
}

export function lotGeneration(line: SeedDispatchSizeLine | null) {
  return line?.generation.name ?? null;
}

export function lotBagQuantity(line: SeedDispatchSizeLine | null) {
  return line ? String(line.bagQuantity) : null;
}

export function lotColdStorage(line: SeedDispatchSizeLine | null) {
  return line?.facility.name ?? null;
}

export function lotContracted(stop: SeedDispatchStop | null) {
  return stop ? formatContractedQuantity(stop.contract) : null;
}

export function lotRequested(stop: SeedDispatchStop | null) {
  return stop ? formatDispatchQuantity(stop.requisition) : null;
}
