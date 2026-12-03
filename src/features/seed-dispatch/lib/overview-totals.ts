import type { SeedContract } from '@/features/seed-contract/types';
import type { SeedDispatch } from '@/features/seed-dispatch/types';

export type SeedSizeGenerationColumn = {
  id: string;
  generationId: string;
  generationName: string;
};

export type OverviewGeneration = {
  id: string;
  name: string;
};

export type SeedSizeColumnGroup = {
  id: string;
  name: string;
  generations: SeedSizeGenerationColumn[];
};

export type DispatchOverviewRow = {
  id: string;
  name: string;
  detail: string | null;
  contractedBags: number | null;
  contractedAcres: string | null;
  requestedBags: number | null;
  requestedAcres: string | null;
  dispatchedBags: number;
  dispatchedByColumn: Record<string, number>;
};

type QuantityBucket = {
  id: string;
  name: string;
  detail: string | null;
  contractedBags: number | null;
  contractedAcresCents: number | null;
  requestedBags: number | null;
  requestedAcresCents: number | null;
  dispatchedBags: number;
  dispatchedByColumn: Map<string, number>;
};

function acresToCents(value: string | null) {
  if (value == null) return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return null;
  return Math.round(parsed * 100);
}

function centsToAcres(cents: number | null) {
  if (cents == null) return null;
  return (cents / 100).toFixed(2);
}

function addNumber(current: number | null, value: number | null) {
  if (value == null) return current;
  return (current ?? 0) + value;
}

function compareNames(left: string, right: string) {
  return left.localeCompare(right, undefined, { numeric: true });
}

function columnId(sizeName: string, generationName: string) {
  return `${sizeName}:${generationName}`;
}

function dispatchedByContract(dispatches: SeedDispatch[]) {
  const totals = new Map<string, number>();
  const byColumn = new Map<string, Map<string, number>>();

  for (const dispatch of dispatches) {
    for (const stop of dispatch.dispatchRequisitions) {
      for (const line of stop.sizeLines) {
        if (line.bagQuantity === 0) continue;
        totals.set(stop.contract.id, (totals.get(stop.contract.id) ?? 0) + line.bagQuantity);
        const columns = byColumn.get(stop.contract.id) ?? new Map<string, number>();
        const id = columnId(line.size.name, line.generation.name);
        columns.set(id, (columns.get(id) ?? 0) + line.bagQuantity);
        byColumn.set(stop.contract.id, columns);
      }
    }
  }

  return { totals, byColumn };
}

function seedSizeColumns(dispatches: SeedDispatch[]): SeedSizeColumnGroup[] {
  const sizes = new Map<string, { name: string; generations: Map<string, string> }>();

  for (const dispatch of dispatches) {
    for (const stop of dispatch.dispatchRequisitions) {
      for (const line of stop.sizeLines) {
        const size = sizes.get(line.size.name) ?? {
          name: line.size.name,
          generations: new Map<string, string>(),
        };
        size.generations.set(line.generation.name, line.generation.name);
        sizes.set(line.size.name, size);
      }
    }
  }

  return [...sizes.values()]
    .sort((left, right) => compareNames(left.name, right.name))
    .map((size) => ({
      id: size.name,
      name: size.name,
      generations: [...size.generations.values()].sort(compareNames).map((generationName) => ({
        id: columnId(size.name, generationName),
        generationId: generationName,
        generationName,
      })),
    }));
}

function addContract(
  bucket: QuantityBucket,
  contract: SeedContract,
  dispatchedBags: number,
  columns: Map<string, number> | undefined,
) {
  bucket.contractedBags = addNumber(bucket.contractedBags, contract.requestedBags);
  bucket.contractedAcresCents = addNumber(
    bucket.contractedAcresCents,
    acresToCents(contract.requestedAcres),
  );

  for (const requisition of contract.requisitions) {
    bucket.requestedBags = addNumber(bucket.requestedBags, requisition.bags);
    bucket.requestedAcresCents = addNumber(
      bucket.requestedAcresCents,
      acresToCents(requisition.acres),
    );
  }

  bucket.dispatchedBags += dispatchedBags;

  if (!columns) return;
  for (const [id, bags] of columns) {
    bucket.dispatchedByColumn.set(id, (bucket.dispatchedByColumn.get(id) ?? 0) + bags);
  }
}

function toRow(bucket: QuantityBucket): DispatchOverviewRow {
  return {
    id: bucket.id,
    name: bucket.name,
    detail: bucket.detail,
    contractedBags: bucket.contractedBags,
    contractedAcres: centsToAcres(bucket.contractedAcresCents),
    requestedBags: bucket.requestedBags,
    requestedAcres: centsToAcres(bucket.requestedAcresCents),
    dispatchedBags: bucket.dispatchedBags,
    dispatchedByColumn: Object.fromEntries(bucket.dispatchedByColumn),
  };
}

function groupRows(
  contracts: SeedContract[],
  dispatched: Map<string, number>,
  byColumn: Map<string, Map<string, number>>,
  keyOf: (contract: SeedContract) => { id: string; name: string; detail: string | null },
) {
  const buckets = new Map<string, QuantityBucket>();

  for (const contract of contracts) {
    const key = keyOf(contract);
    const bucket = buckets.get(key.id) ?? {
      id: key.id,
      name: key.name,
      detail: key.detail,
      contractedBags: null,
      contractedAcresCents: null,
      requestedBags: null,
      requestedAcresCents: null,
      dispatchedBags: 0,
      dispatchedByColumn: new Map(),
    };
    addContract(bucket, contract, dispatched.get(contract.id) ?? 0, byColumn.get(contract.id));
    buckets.set(key.id, bucket);
  }

  return [...buckets.values()]
    .map(toRow)
    .sort((left, right) => left.name.localeCompare(right.name));
}

export function overviewGenerations(sizeColumns: SeedSizeColumnGroup[]): OverviewGeneration[] {
  const generations = new Map<string, string>();

  for (const size of sizeColumns) {
    for (const generation of size.generations) {
      generations.set(generation.generationId, generation.generationName);
    }
  }

  return [...generations.entries()]
    .map(([id, name]) => ({ id, name }))
    .sort((left, right) => compareNames(left.name, right.name));
}

function farmerDetail(contract: SeedContract) {
  return [contract.farmer.station.name, contract.farmer.family?.name].filter(Boolean).join(' · ');
}

export function dispatchOverviewTotals(contracts: SeedContract[], dispatches: SeedDispatch[]) {
  const dispatched = dispatchedByContract(dispatches);
  const group = (
    keyOf: (contract: SeedContract) => { id: string; name: string; detail: string | null },
  ) => groupRows(contracts, dispatched.totals, dispatched.byColumn, keyOf);

  return {
    sizeColumns: seedSizeColumns(dispatches),
    byFarmer: group((contract) => ({
      id: contract.farmer.id,
      name: contract.farmer.name,
      detail: farmerDetail(contract) || null,
    })),
    byStation: group((contract) => ({
      id: contract.farmer.station.id,
      name: contract.farmer.station.name,
      detail: null,
    })),
    byVariety: group((contract) => ({
      id: contract.variety.id,
      name: contract.variety.name,
      detail: null,
    })),
  };
}
