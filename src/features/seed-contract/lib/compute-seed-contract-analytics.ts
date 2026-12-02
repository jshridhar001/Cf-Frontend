import type { SeedContract } from '@/features/seed-contract/types';

export type StationAnalytics = {
  id: string;
  name: string;
  contracts: number;
  farmers: number;
  /** Contracted acres from acre-based contracts. */
  acres: number;
  acresSharePct: number;
  dispatchedAcres: number;
  acresByVariety: Record<string, number>;
  /** "Extra bags": bag-based contracts and their requisitions. */
  bagContracts: number;
  requestedBags: number;
  scheduledBags: number;
  dispatchedBags: number;
};

export type VarietyAnalytics = {
  id: string;
  name: string;
  contracts: number;
  farmers: number;
  acres: number;
  acresSharePct: number;
  dispatchedAcres: number;
  requestedBags: number;
};

export type AttentionFinding = {
  id: string;
  title: string;
  detail: string;
  count: number;
};

export type SeedContractAnalytics = {
  totals: {
    contracts: number;
    farmers: number;
    familyGroups: number;
    stations: number;
    varieties: number;
    acres: number;
    dispatchedAcres: number;
    dispatchProgressPct: number;
    pending: number;
    approved: number;
    /** Shown separately; not part of the other totals. */
    rejected: number;
  };
  extraBags: {
    contracts: number;
    requested: number;
    scheduled: number;
    dispatched: number;
    dispatchedPct: number;
  };
  varieties: VarietyAnalytics[];
  /** Sorted by contracted acres, descending. */
  stations: StationAnalytics[];
  /** Stations with extra bags, sorted by requested bags, descending. */
  extraBagStations: StationAnalytics[];
  topExtraBagStation: StationAnalytics | null;
  attention: AttentionFinding[];
};

function toNumber(value: string | number | null | undefined): number {
  if (value == null || value === '') return 0;
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function pct(part: number, whole: number): number {
  return whole > 0 ? (part / whole) * 100 : 0;
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Rejected contracts are left out of every total. */
export function activeContracts(contracts: SeedContract[]): SeedContract[] {
  return contracts.filter((contract) => contract.status !== 'REJECTED');
}

export function computeSeedContractAnalytics(allContracts: SeedContract[]): SeedContractAnalytics {
  const contracts = activeContracts(allContracts);

  const stationMap = new Map<string, StationAnalytics>();
  const stationFarmers = new Map<string, Set<string>>();
  const varietyMap = new Map<string, VarietyAnalytics>();
  const varietyFarmers = new Map<string, Set<string>>();
  const farmers = new Set<string>();
  const families = new Set<string>();

  let acres = 0;
  let dispatchedAcres = 0;
  let pending = 0;
  let approved = 0;
  let noQuantity = 0;
  let noRequisitions = 0;
  const extra = { contracts: 0, requested: 0, scheduled: 0, dispatched: 0 };

  for (const contract of contracts) {
    const { station } = contract.farmer;
    const isBagContract = contract.requestedBags != null;
    const contractAcres = isBagContract ? 0 : toNumber(contract.requestedAcres);
    const contractDispatchedAcres = isBagContract ? 0 : toNumber(contract.fulfilledAcres);
    const requestedBags = isBagContract ? toNumber(contract.requestedBags) : 0;
    const dispatchedBags = isBagContract ? toNumber(contract.fulfilledBags) : 0;
    const scheduledBags = isBagContract
      ? contract.requisitions
          .filter((requisition) => requisition.status !== 'REJECTED')
          .reduce((sum, requisition) => sum + toNumber(requisition.bags), 0)
      : 0;

    farmers.add(contract.farmer.id);
    if (contract.farmer.family) families.add(contract.farmer.family.id);
    if (contract.status === 'PENDING') pending += 1;
    if (contract.status === 'APPROVED') approved += 1;
    if (contract.requestedBags == null && contract.requestedAcres == null) noQuantity += 1;
    if (contract.requisitions.length === 0) noRequisitions += 1;

    acres += contractAcres;
    dispatchedAcres += contractDispatchedAcres;
    if (isBagContract) {
      extra.contracts += 1;
      extra.requested += requestedBags;
      extra.scheduled += scheduledBags;
      extra.dispatched += dispatchedBags;
    }

    let stationRow = stationMap.get(station.id);
    if (!stationRow) {
      stationRow = {
        id: station.id,
        name: station.name,
        contracts: 0,
        farmers: 0,
        acres: 0,
        acresSharePct: 0,
        dispatchedAcres: 0,
        acresByVariety: {},
        bagContracts: 0,
        requestedBags: 0,
        scheduledBags: 0,
        dispatchedBags: 0,
      };
      stationMap.set(station.id, stationRow);
      stationFarmers.set(station.id, new Set());
    }
    stationRow.contracts += 1;
    stationRow.acres += contractAcres;
    stationRow.dispatchedAcres += contractDispatchedAcres;
    stationRow.acresByVariety[contract.variety.name] =
      (stationRow.acresByVariety[contract.variety.name] ?? 0) + contractAcres;
    if (isBagContract) stationRow.bagContracts += 1;
    stationRow.requestedBags += requestedBags;
    stationRow.scheduledBags += scheduledBags;
    stationRow.dispatchedBags += dispatchedBags;
    stationFarmers.get(station.id)?.add(contract.farmer.id);

    let varietyRow = varietyMap.get(contract.variety.id);
    if (!varietyRow) {
      varietyRow = {
        id: contract.variety.id,
        name: contract.variety.name,
        contracts: 0,
        farmers: 0,
        acres: 0,
        acresSharePct: 0,
        dispatchedAcres: 0,
        requestedBags: 0,
      };
      varietyMap.set(contract.variety.id, varietyRow);
      varietyFarmers.set(contract.variety.id, new Set());
    }
    varietyRow.contracts += 1;
    varietyRow.acres += contractAcres;
    varietyRow.dispatchedAcres += contractDispatchedAcres;
    varietyRow.requestedBags += requestedBags;
    varietyFarmers.get(contract.variety.id)?.add(contract.farmer.id);
  }

  const stations = [...stationMap.values()]
    .map((station) => ({
      ...station,
      farmers: stationFarmers.get(station.id)?.size ?? 0,
      acres: round(station.acres),
      dispatchedAcres: round(station.dispatchedAcres),
      acresSharePct: pct(station.acres, acres),
    }))
    .sort((a, b) => b.acres - a.acres || a.name.localeCompare(b.name));

  const varieties = [...varietyMap.values()]
    .map((variety) => ({
      ...variety,
      farmers: varietyFarmers.get(variety.id)?.size ?? 0,
      acres: round(variety.acres),
      dispatchedAcres: round(variety.dispatchedAcres),
      acresSharePct: pct(variety.acres, acres),
    }))
    .sort((a, b) => b.acres - a.acres || a.name.localeCompare(b.name));

  const extraBagStations = stations
    .filter((station) => station.bagContracts > 0)
    .sort((a, b) => b.requestedBags - a.requestedBags || a.name.localeCompare(b.name));

  const attention: AttentionFinding[] = [];
  if (noQuantity > 0) {
    attention.push({
      id: 'no-quantity',
      title: 'Contracts without a quantity',
      detail: 'Neither acres nor bags are set, so they are left out of the totals.',
      count: noQuantity,
    });
  }
  if (noRequisitions > 0) {
    attention.push({
      id: 'no-requisitions',
      title: 'Contracts without requisitions',
      detail: 'No delivery has been scheduled yet.',
      count: noRequisitions,
    });
  }
  if (pending > 0) {
    attention.push({
      id: 'pending',
      title: 'Contracts awaiting approval',
      detail: 'Pending contracts are included in the totals.',
      count: pending,
    });
  }

  return {
    totals: {
      contracts: contracts.length,
      farmers: farmers.size,
      familyGroups: families.size,
      stations: stationMap.size,
      varieties: varietyMap.size,
      acres: round(acres),
      dispatchedAcres: round(dispatchedAcres),
      dispatchProgressPct: pct(dispatchedAcres, acres),
      pending,
      approved,
      rejected: allContracts.length - contracts.length,
    },
    extraBags: {
      ...extra,
      dispatchedPct: pct(extra.dispatched, extra.requested),
    },
    varieties,
    stations,
    extraBagStations,
    topExtraBagStation: extraBagStations[0] ?? null,
    attention,
  };
}

export const OTHER_STATION_ID = '__other__';

/**
 * Keeps the `limit` biggest stations by acres and folds the rest into one "Other" row.
 */
export function limitStationsByAcres(stations: StationAnalytics[], limit = 12): StationAnalytics[] {
  const withAcres = stations.filter((station) => station.acres > 0);
  if (withAcres.length <= limit) return withAcres;

  const head = withAcres.slice(0, limit - 1);
  const rest = withAcres.slice(limit - 1);
  const other: StationAnalytics = {
    id: OTHER_STATION_ID,
    name: `Other (${rest.length})`,
    contracts: 0,
    farmers: 0,
    acres: 0,
    acresSharePct: 0,
    dispatchedAcres: 0,
    acresByVariety: {},
    bagContracts: 0,
    requestedBags: 0,
    scheduledBags: 0,
    dispatchedBags: 0,
  };
  for (const station of rest) {
    other.contracts += station.contracts;
    other.farmers += station.farmers;
    other.acres += station.acres;
    other.acresSharePct += station.acresSharePct;
    other.dispatchedAcres += station.dispatchedAcres;
    for (const [name, value] of Object.entries(station.acresByVariety)) {
      other.acresByVariety[name] = (other.acresByVariety[name] ?? 0) + value;
    }
  }
  other.acres = round(other.acres);
  return [...head, other];
}
