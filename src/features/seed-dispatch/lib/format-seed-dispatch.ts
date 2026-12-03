import type {
  SeedDispatchContract,
  SeedDispatchRequisition,
  SeedDispatchSizeLine,
  SeedDispatchStatus,
  SeedDispatchStopStatus,
} from '@/features/seed-dispatch/types';

export function formatDispatchStatus(status: SeedDispatchStatus) {
  if (status === 'IN_TRANSIT') return 'In transit';
  if (status === 'DELIVERED') return 'Delivered';
  return 'Null';
}

export function formatDispatchStopStatus(status: SeedDispatchStopStatus) {
  return status === 'RECEIVED' ? 'Received' : 'Pending';
}

export function formatDispatchQuantity(
  quantity: Pick<SeedDispatchRequisition, 'bags' | 'acres'> | null,
) {
  if (!quantity) return null;
  if (quantity.bags != null) return `${quantity.bags} bags`;
  if (quantity.acres != null) return `${quantity.acres} acres`;
  return null;
}

export function formatContractedQuantity(
  contract: Pick<SeedDispatchContract, 'requestedBags' | 'requestedAcres'>,
) {
  if (contract.requestedBags != null) return `${contract.requestedBags} bags`;
  if (contract.requestedAcres != null) return `${contract.requestedAcres} acres`;
  return null;
}

export function formatSizeLine(line: SeedDispatchSizeLine) {
  return `${line.bagQuantity} ${line.size.name} · ${line.generation.name} · ${line.facility.name}`;
}

export function formatDispatchedBags(lines: Array<Pick<SeedDispatchSizeLine, 'bagQuantity'>>) {
  if (lines.length === 0) return null;
  const total = lines.reduce((sum, line) => sum + line.bagQuantity, 0);
  return `${total} bags`;
}
