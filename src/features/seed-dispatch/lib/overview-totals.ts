import type { SeedContract } from '@/features/seed-contract/types';
import type { SeedDispatch } from '@/features/seed-dispatch/types';

export const ALL_GENERATIONS = 'all';

export type GenerationFilter = typeof ALL_GENERATIONS | string;

export type SeedSizeGenerationColumn = {
  id: string;
  generationId: string;
  generationName: string;
};

export type OverviewGeneration = {
  id: string;
  name: string;
};

export type VisibleSizeColumn = {
  id: string;
  name: string;
  columnIds: string[];
};

export type SeedSizeColumnGroup = {
  id: string;
  name: string;
  generations: SeedSizeGenerationColumn[];
};

export type SeedSizeAcreRate = {
  varietyId: string;
  name: string;
  seedBagsPerAcre: number | null;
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
  dispatchedAcresByColumn: Record<string, string>;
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
  dispatchedAcresCentsByColumn: Map<string, number>;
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

function rateKey(varietyId: string, sizeName: string) {
  return `${varietyId}:${sizeName}`;
}

function bagsPerAcreByVariety(seedSizes: SeedSizeAcreRate[]) {
  const rates = new Map<string, number>();
  for (const size of seedSizes) {
    if (size.seedBagsPerAcre == null || size.seedBagsPerAcre === 0) continue;
    rates.set(rateKey(size.varietyId, size.name), size.seedBagsPerAcre);
  }
  return rates;
}

function acresCentsForBags(bags: number, bagsPerAcre: number | undefined) {
  if (bagsPerAcre == null) return null;
  return Math.round((bags / bagsPerAcre) * 100);
}

function dispatchedByContract(dispatches: SeedDispatch[], seedSizes: SeedSizeAcreRate[]) {
  const rates = bagsPerAcreByVariety(seedSizes);
  const totals = new Map<string, number>();
  const byColumn = new Map<string, Map<string, number>>();
  const acresByColumn = new Map<string, Map<string, number>>();

  for (const dispatch of dispatches) {
    for (const stop of dispatch.dispatchRequisitions) {
      for (const line of stop.sizeLines) {
        if (line.bagQuantity === 0) continue;
        totals.set(stop.contract.id, (totals.get(stop.contract.id) ?? 0) + line.bagQuantity);
        const columns = byColumn.get(stop.contract.id) ?? new Map<string, number>();
        const id = columnId(line.size.name, line.generation.name);
        columns.set(id, (columns.get(id) ?? 0) + line.bagQuantity);
        byColumn.set(stop.contract.id, columns);

        const varietyId = stop.contract.variety?.id;
        const acresCents = acresCentsForBags(
          line.bagQuantity,
          varietyId ? rates.get(rateKey(varietyId, line.size.name)) : undefined,
        );
        if (acresCents == null) continue;
        const acres = acresByColumn.get(stop.contract.id) ?? new Map<string, number>();
        acres.set(id, (acres.get(id) ?? 0) + acresCents);
        acresByColumn.set(stop.contract.id, acres);
      }
    }
  }

  return { totals, byColumn, acresByColumn };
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
  acresColumns: Map<string, number> | undefined,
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

  if (columns) {
    for (const [id, bags] of columns) {
      bucket.dispatchedByColumn.set(id, (bucket.dispatchedByColumn.get(id) ?? 0) + bags);
    }
  }

  if (!acresColumns) return;
  for (const [id, cents] of acresColumns) {
    bucket.dispatchedAcresCentsByColumn.set(
      id,
      (bucket.dispatchedAcresCentsByColumn.get(id) ?? 0) + cents,
    );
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
    dispatchedAcresByColumn: Object.fromEntries(
      [...bucket.dispatchedAcresCentsByColumn].map(([id, cents]) => [id, (cents / 100).toFixed(2)]),
    ),
  };
}

function groupRows(
  contracts: SeedContract[],
  dispatched: Map<string, number>,
  byColumn: Map<string, Map<string, number>>,
  acresByColumn: Map<string, Map<string, number>>,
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
      dispatchedAcresCentsByColumn: new Map(),
    };
    addContract(
      bucket,
      contract,
      dispatched.get(contract.id) ?? 0,
      byColumn.get(contract.id),
      acresByColumn.get(contract.id),
    );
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

export function sizesForGeneration(
  sizeColumns: SeedSizeColumnGroup[],
  generationId: GenerationFilter | null,
): VisibleSizeColumn[] {
  if (!generationId) return [];

  if (generationId === ALL_GENERATIONS) {
    return sizeColumns.map((size) => ({
      id: size.id,
      name: size.name,
      columnIds: size.generations.map((generation) => generation.id),
    }));
  }

  return sizeColumns.flatMap((size) => {
    const generation = size.generations.find((item) => item.generationId === generationId);
    if (!generation) return [];
    return [{ id: size.id, name: size.name, columnIds: [generation.id] }];
  });
}

function farmerDetail(contract: SeedContract) {
  return [contract.farmer.station.name, contract.farmer.family?.name].filter(Boolean).join(' · ');
}

function countedDispatches(dispatches: SeedDispatch[], includeInTransit: boolean) {
  if (includeInTransit) return dispatches;
  return dispatches.filter((dispatch) => dispatch.status !== 'IN_TRANSIT');
}

export function dispatchOverviewTotals(
  contracts: SeedContract[],
  dispatches: SeedDispatch[],
  seedSizes: SeedSizeAcreRate[] = [],
  includeInTransit = false,
) {
  const counted = countedDispatches(dispatches, includeInTransit);
  const dispatched = dispatchedByContract(counted, seedSizes);
  const group = (
    keyOf: (contract: SeedContract) => { id: string; name: string; detail: string | null },
  ) =>
    groupRows(contracts, dispatched.totals, dispatched.byColumn, dispatched.acresByColumn, keyOf);

  return {
    sizeColumns: seedSizeColumns(counted),
    byFarmer: group((contract) => ({
      id: contract.farmer.id,
      name: contract.farmer.name,
      detail: farmerDetail(contract) || null,
    })),
    byFamily: group((contract) => ({
      id: contract.farmer.family?.id ?? 'no-family',
      name: contract.farmer.family?.name ?? 'No family',
      detail: null,
    })).sort((left, right) => {
      if (left.id === 'no-family') return 1;
      if (right.id === 'no-family') return -1;
      return left.name.localeCompare(right.name);
    }),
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
