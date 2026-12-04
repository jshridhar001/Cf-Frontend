import type { FieldMaster } from '@/features/field-operations/fields/types';
import type { SeedContract } from '@/features/seed-contract/types';
import type { SeedDispatch, SeedDispatchStop } from '@/features/seed-dispatch/types';

export type ScopedDispatch = {
  dispatch: SeedDispatch;
  /** Only the stops that belong to the farmers in scope. */
  stops: SeedDispatchStop[];
};

export type ProfileStats = {
  contracts: number;
  contractedBags: number;
  contractedAcres: string;
  fulfilledBags: number;
  fulfilledAcres: string;
  requisitions: { total: number; pending: number; approved: number; rejected: number };
  dispatches: { total: number; inTransit: number; dispatchedBags: number; deliveredBags: number };
  fields: { count: number; acres: string };
};

function toCents(value: string | number | null | undefined) {
  if (value == null) return 0;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.round(parsed * 100) : 0;
}

function fromCents(cents: number) {
  return (cents / 100).toFixed(2);
}

export function filterContractsByFarmers(contracts: SeedContract[], farmerIds: readonly string[]) {
  const ids = new Set(farmerIds);
  return contracts.filter((contract) => ids.has(contract.farmer.id));
}

export function filterFieldsByFarmers(fields: FieldMaster[], farmerIds: readonly string[]) {
  const ids = new Set(farmerIds);
  return fields.filter((field) => ids.has(field.farmer.id));
}

export function scopeDispatchesToFarmers(
  dispatches: SeedDispatch[],
  farmerIds: readonly string[],
): ScopedDispatch[] {
  const ids = new Set(farmerIds);
  return dispatches.flatMap((dispatch) => {
    const stops = dispatch.dispatchRequisitions.filter((stop) => ids.has(stop.contract.farmer.id));
    return stops.length > 0 ? [{ dispatch, stops }] : [];
  });
}

export function stopBags(stop: SeedDispatchStop) {
  return stop.sizeLines.reduce((total, line) => total + line.bagQuantity, 0);
}

export function computeProfileStats(input: {
  contracts: SeedContract[];
  dispatches: ScopedDispatch[];
  fields: FieldMaster[];
}): ProfileStats {
  const { contracts, dispatches, fields } = input;

  let contractedBags = 0;
  let contractedAcres = 0;
  let fulfilledBags = 0;
  let fulfilledAcres = 0;
  const requisitions = { total: 0, pending: 0, approved: 0, rejected: 0 };

  for (const contract of contracts) {
    contractedBags += contract.requestedBags ?? 0;
    contractedAcres += toCents(contract.requestedAcres);
    fulfilledBags += contract.fulfilledBags ?? 0;
    fulfilledAcres += toCents(contract.fulfilledAcres);
    for (const requisition of contract.requisitions) {
      requisitions.total += 1;
      if (requisition.status === 'PENDING') requisitions.pending += 1;
      else if (requisition.status === 'APPROVED') requisitions.approved += 1;
      else requisitions.rejected += 1;
    }
  }

  let dispatchedBags = 0;
  let deliveredBags = 0;
  let inTransit = 0;
  for (const { dispatch, stops } of dispatches) {
    if (dispatch.status === 'IN_TRANSIT') inTransit += 1;
    for (const stop of stops) {
      const bags = stopBags(stop);
      dispatchedBags += bags;
      if (stop.status === 'RECEIVED') deliveredBags += bags;
    }
  }

  return {
    contracts: contracts.length,
    contractedBags,
    contractedAcres: fromCents(contractedAcres),
    fulfilledBags,
    fulfilledAcres: fromCents(fulfilledAcres),
    requisitions,
    dispatches: {
      total: dispatches.length,
      inTransit,
      dispatchedBags,
      deliveredBags,
    },
    fields: {
      count: fields.length,
      acres: fromCents(fields.reduce((total, field) => total + toCents(field.acres), 0)),
    },
  };
}

const bagFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const acreFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatBags(value: number) {
  return bagFormatter.format(value);
}

export function formatAcres(value: string | number | null | undefined) {
  if (value == null || value === '') return '0';
  const parsed = Number(value);
  return Number.isFinite(parsed) ? acreFormatter.format(parsed) : String(value);
}

/** Percentage (0-100) of `part` over `whole`, clamped. Returns 0 when `whole` is empty. */
export function percentOf(part: number, whole: number) {
  if (!whole || whole <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((part / whole) * 100)));
}
