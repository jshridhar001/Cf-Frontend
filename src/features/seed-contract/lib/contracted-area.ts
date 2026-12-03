import type { SeedContract, SeedContractStatus } from '@/features/seed-contract/types';

export const CONTRACTED_AREA_STATUS_ORDER = [
  'APPROVED',
  'PENDING',
  'REJECTED',
] as const satisfies readonly SeedContractStatus[];

export type ContractedQuantity = {
  acres: string;
  bags: number;
};

export type ContractedStatusSplit = Record<SeedContractStatus, ContractedQuantity>;

export type ContractedAreaRow = {
  id: string;
  name: string;
  total: ContractedQuantity;
  byStatus: ContractedStatusSplit;
};

export type ContractedAreaAnalytics = {
  total: ContractedQuantity;
  byStatus: ContractedStatusSplit;
  stations: ContractedAreaRow[];
  varieties: ContractedAreaRow[];
};

type QuantityCents = {
  acresCents: number;
  bags: number;
};

type QuantityGroup = {
  id: string;
  name: string;
  total: QuantityCents;
  byStatus: Record<SeedContractStatus, QuantityCents>;
};

function emptyQuantity(): QuantityCents {
  return { acresCents: 0, bags: 0 };
}

function emptyStatusQuantities(): Record<SeedContractStatus, QuantityCents> {
  return {
    PENDING: emptyQuantity(),
    APPROVED: emptyQuantity(),
    REJECTED: emptyQuantity(),
  };
}

function acresToCents(value: string | null) {
  if (value == null) return 0;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return 0;
  return Math.round(parsed * 100);
}

function addQuantity(target: QuantityCents, acres: string | null, bags: number | null) {
  target.acresCents += acresToCents(acres);
  target.bags += bags ?? 0;
}

function toQuantity(value: QuantityCents): ContractedQuantity {
  return {
    acres: (value.acresCents / 100).toFixed(2),
    bags: value.bags,
  };
}

function toStatusSplit(value: Record<SeedContractStatus, QuantityCents>): ContractedStatusSplit {
  return {
    PENDING: toQuantity(value.PENDING),
    APPROVED: toQuantity(value.APPROVED),
    REJECTED: toQuantity(value.REJECTED),
  };
}

export type QuantityEntry = {
  status: SeedContractStatus;
  acres: string | null;
  bags: number | null;
  station: { id: string; name: string };
  variety: { id: string; name: string };
};

function addToGroup(
  groups: Map<string, QuantityGroup>,
  ref: { id: string; name: string },
  entry: QuantityEntry,
) {
  const existing = groups.get(ref.id);
  const group = existing ?? {
    id: ref.id,
    name: ref.name,
    total: emptyQuantity(),
    byStatus: emptyStatusQuantities(),
  };

  if (!existing) groups.set(ref.id, group);

  addQuantity(group.total, entry.acres, entry.bags);
  addQuantity(group.byStatus[entry.status], entry.acres, entry.bags);
}

function toRows(groups: Map<string, QuantityGroup>): ContractedAreaRow[] {
  return [...groups.values()]
    .sort((left, right) => {
      if (right.total.acresCents !== left.total.acresCents) {
        return right.total.acresCents - left.total.acresCents;
      }
      return left.name.localeCompare(right.name);
    })
    .map((group) => ({
      id: group.id,
      name: group.name,
      total: toQuantity(group.total),
      byStatus: toStatusSplit(group.byStatus),
    }));
}

export function sumContractedAreaRows(rows: ContractedAreaRow[]): {
  total: ContractedQuantity;
  byStatus: ContractedStatusSplit;
} {
  const total = emptyQuantity();
  const byStatus = emptyStatusQuantities();

  for (const row of rows) {
    addQuantity(total, row.total.acres, row.total.bags);
    for (const status of CONTRACTED_AREA_STATUS_ORDER) {
      addQuantity(byStatus[status], row.byStatus[status].acres, row.byStatus[status].bags);
    }
  }

  return {
    total: toQuantity(total),
    byStatus: toStatusSplit(byStatus),
  };
}

export function computeQuantityAnalytics(entries: QuantityEntry[]): ContractedAreaAnalytics {
  const total = emptyQuantity();
  const byStatus = emptyStatusQuantities();
  const stations = new Map<string, QuantityGroup>();
  const varieties = new Map<string, QuantityGroup>();

  for (const entry of entries) {
    addQuantity(total, entry.acres, entry.bags);
    addQuantity(byStatus[entry.status], entry.acres, entry.bags);
    addToGroup(stations, entry.station, entry);
    addToGroup(varieties, entry.variety, entry);
  }

  return {
    total: toQuantity(total),
    byStatus: toStatusSplit(byStatus),
    stations: toRows(stations),
    varieties: toRows(varieties),
  };
}

export function computeContractedArea(contracts: SeedContract[]): ContractedAreaAnalytics {
  return computeQuantityAnalytics(
    contracts.map((contract) => ({
      status: contract.status,
      acres: contract.requestedAcres,
      bags: contract.requestedBags,
      station: contract.farmer.station,
      variety: contract.variety,
    })),
  );
}
