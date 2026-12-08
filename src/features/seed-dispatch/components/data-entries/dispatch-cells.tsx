import { Badge } from '@/components/ui/badge';
import {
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
  const familyName = contract.farmer.family?.name?.trim() || null;
  const farmerName = contract.farmer.name.trim();
  const detail =
    familyName && familyName.localeCompare(farmerName, undefined, { sensitivity: 'accent' }) !== 0
      ? familyName
      : null;

  return (
    <div className="min-w-0">
      <div className="font-medium">{contract.farmer.name}</div>
      {detail ? <div className="text-sm text-muted-foreground">{detail}</div> : null}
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

export function lotContractBags(stop: SeedDispatchStop | null) {
  const bags = stop?.contract.requestedBags;
  return bags == null ? null : String(bags);
}

export function lotContractAcres(stop: SeedDispatchStop | null) {
  return stop?.contract.requestedAcres ?? null;
}

export function lotRequestedBags(stop: SeedDispatchStop | null) {
  const bags = stop?.requisition?.bags;
  return bags == null ? null : String(bags);
}

export function lotRequestedAcres(stop: SeedDispatchStop | null) {
  return stop?.requisition?.acres ?? null;
}
