import type { FieldMaster } from '@/features/field-operations/fields/types';
import type { SeedDispatch } from '@/features/seed-dispatch/types';

export const UNKNOWN_PLACE_ID = 'unknown';
export const UNKNOWN_PLACE_NAME = 'Unknown';

export type FieldStageTotals = {
  fieldCount: number;
  acres: number;
};

export type FieldOverviewBreakdownRow = {
  id: string;
  name: string;
  fieldCount: number;
  registeredAcres: number;
  dispatchedAcres: number;
  plantedAcres: number;
  rougedAcres: number;
  registeredNotPlanted: FieldStageTotals;
  plantedNotRouged: FieldStageTotals;
  rougedNoStripTests: FieldStageTotals;
};

export type FieldVarietySizeBreakdown = {
  id: string;
  name: string;
  bySize: FieldOverviewBreakdownRow[];
};

export type FieldOverviewAnalytics = {
  registered: FieldStageTotals;
  planted: FieldStageTotals;
  rouged: FieldStageTotals;
  registeredNotPlanted: FieldStageTotals;
  plantedNotRouged: FieldStageTotals;
  rougedNoStripTests: FieldStageTotals;
  byStation: FieldOverviewBreakdownRow[];
  byOfficer: FieldOverviewBreakdownRow[];
  byVariety: FieldOverviewBreakdownRow[];
  bySize: FieldOverviewBreakdownRow[];
  byVarietySizes: FieldVarietySizeBreakdown[];
};

export type FieldOverviewSeedSizeRate = {
  varietyId: string;
  name: string;
  seedBagsPerAcre: number | null;
};

export type FieldOverviewAnalyticsOptions = {
  dispatches?: SeedDispatch[];
  seedSizes?: FieldOverviewSeedSizeRate[];
};

function emptyStage(): FieldStageTotals {
  return { fieldCount: 0, acres: 0 };
}

function emptyBreakdownRow(id: string, name: string): FieldOverviewBreakdownRow {
  return {
    id,
    name,
    fieldCount: 0,
    registeredAcres: 0,
    dispatchedAcres: 0,
    plantedAcres: 0,
    rougedAcres: 0,
    registeredNotPlanted: emptyStage(),
    plantedNotRouged: emptyStage(),
    rougedNoStripTests: emptyStage(),
  };
}

export function toAcresNumber(value: string | null | undefined): number {
  if (value == null || value === '') return 0;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function sumPlantedAcres(field: FieldMaster): number {
  return field.plantations.reduce((sum, plantation) => sum + toAcresNumber(plantation.acresPlanted), 0);
}

function placeKey(place: { id: string; name: string } | null | undefined): {
  id: string;
  name: string;
} {
  if (!place) return { id: UNKNOWN_PLACE_ID, name: UNKNOWN_PLACE_NAME };
  return { id: place.id, name: place.name };
}

function ensureRow(
  map: Map<string, FieldOverviewBreakdownRow>,
  id: string,
  name: string,
): FieldOverviewBreakdownRow {
  const existing = map.get(id);
  if (existing) return existing;
  const row = emptyBreakdownRow(id, name);
  map.set(id, row);
  return row;
}

function bumpStage(stage: FieldStageTotals, acres: number) {
  stage.fieldCount += 1;
  stage.acres += acres;
}

function sortBreakdown(rows: FieldOverviewBreakdownRow[]) {
  return rows.sort(
    (a, b) =>
      b.plantedAcres - a.plantedAcres ||
      b.registeredAcres - a.registeredAcres ||
      a.name.localeCompare(b.name),
  );
}

function applyFieldBreakdown(
  row: FieldOverviewBreakdownRow,
  registeredAcres: number,
  plantedAcres: number,
  hasPlantation: boolean,
  hasRouging: boolean,
  hasStripTests: boolean,
) {
  row.fieldCount += 1;
  row.registeredAcres += registeredAcres;

  if (hasPlantation) {
    row.plantedAcres += plantedAcres;
  }
  if (hasRouging) {
    row.rougedAcres += plantedAcres;
  }

  if (!hasPlantation) {
    bumpStage(row.registeredNotPlanted, registeredAcres);
  } else if (!hasRouging) {
    bumpStage(row.plantedNotRouged, plantedAcres);
  } else if (!hasStripTests) {
    bumpStage(row.rougedNoStripTests, plantedAcres);
  }
}

function bumpDistinctFieldCount(seen: Map<string, Set<string>>, key: string, fieldId: string) {
  const set = seen.get(key) ?? new Set<string>();
  if (set.has(fieldId)) return false;
  set.add(fieldId);
  seen.set(key, set);
  return true;
}

function applyPlantationBreakdown(
  row: FieldOverviewBreakdownRow,
  fieldIds: Map<string, Set<string>>,
  plantedNotRougedFields: Map<string, Set<string>>,
  rougedNoStripFields: Map<string, Set<string>>,
  seenKey: string,
  fieldId: string,
  registeredAcres: number,
  acres: number,
  hasRouging: boolean,
  hasStripTests: boolean,
) {
  if (bumpDistinctFieldCount(fieldIds, seenKey, fieldId)) {
    row.fieldCount += 1;
    row.registeredAcres += registeredAcres;
  }

  row.plantedAcres += acres;
  if (hasRouging) {
    row.rougedAcres += acres;
  }

  if (!hasRouging) {
    row.plantedNotRouged.acres += acres;
    if (bumpDistinctFieldCount(plantedNotRougedFields, seenKey, fieldId)) {
      row.plantedNotRouged.fieldCount += 1;
    }
  } else if (!hasStripTests) {
    row.rougedNoStripTests.acres += acres;
    if (bumpDistinctFieldCount(rougedNoStripFields, seenKey, fieldId)) {
      row.rougedNoStripTests.fieldCount += 1;
    }
  }
}

function rateKey(varietyId: string, sizeName: string) {
  return `${varietyId}:${sizeName}`;
}

function bagsPerAcreByVariety(seedSizes: FieldOverviewSeedSizeRate[]) {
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

function addCents(map: Map<string, number>, key: string, cents: number) {
  map.set(key, (map.get(key) ?? 0) + cents);
}

function applyDispatchedAcres(
  fields: FieldMaster[],
  dispatches: SeedDispatch[],
  seedSizes: FieldOverviewSeedSizeRate[],
  stationMap: Map<string, FieldOverviewBreakdownRow>,
  officerMap: Map<string, FieldOverviewBreakdownRow>,
  varietyMap: Map<string, FieldOverviewBreakdownRow>,
  sizeMap: Map<string, FieldOverviewBreakdownRow>,
  varietySizeMaps: Map<string, { name: string; sizes: Map<string, FieldOverviewBreakdownRow> }>,
) {
  const officerIdsByFarmer = new Map<string, Set<string>>();
  for (const field of fields) {
    const set = officerIdsByFarmer.get(field.farmer.id) ?? new Set<string>();
    set.add(field.assignedOfficer.id);
    officerIdsByFarmer.set(field.farmer.id, set);
  }

  const rates = bagsPerAcreByVariety(seedSizes);
  const byStationCents = new Map<string, number>();
  const byFarmerCents = new Map<string, number>();
  const byVarietyCents = new Map<string, number>();
  const bySizeNameCents = new Map<string, number>();
  const byVarietySizeCents = new Map<string, number>();

  for (const dispatch of dispatches) {
    if (dispatch.status === 'NULL') continue;

    for (const stop of dispatch.dispatchRequisitions) {
      const stationId = stop.contract.farmer.station.id;
      const farmerId = stop.contract.farmer.id;
      const varietyId = stop.contract.variety.id;

      for (const line of stop.sizeLines) {
        if (line.bagQuantity === 0) continue;
        const cents = acresCentsForBags(
          line.bagQuantity,
          rates.get(rateKey(varietyId, line.size.name)),
        );
        if (cents == null) continue;

        addCents(byStationCents, stationId, cents);
        addCents(byFarmerCents, farmerId, cents);
        addCents(byVarietyCents, varietyId, cents);
        addCents(bySizeNameCents, line.size.name, cents);
        addCents(byVarietySizeCents, `${varietyId}::${line.size.name}`, cents);
      }
    }
  }

  for (const [id, cents] of byStationCents) {
    const row = stationMap.get(id);
    if (row) row.dispatchedAcres += cents / 100;
  }

  for (const [farmerId, cents] of byFarmerCents) {
    const officerIds = officerIdsByFarmer.get(farmerId);
    if (!officerIds) continue;
    const acres = cents / 100;
    for (const officerId of officerIds) {
      const row = officerMap.get(officerId);
      if (row) row.dispatchedAcres += acres;
    }
  }

  for (const [id, cents] of byVarietyCents) {
    const row = varietyMap.get(id);
    if (row) row.dispatchedAcres += cents / 100;
  }

  for (const row of sizeMap.values()) {
    const cents = bySizeNameCents.get(row.name);
    if (cents != null) row.dispatchedAcres += cents / 100;
  }

  for (const [varietyId, bucket] of varietySizeMaps) {
    for (const row of bucket.sizes.values()) {
      const cents = byVarietySizeCents.get(`${varietyId}::${row.name}`);
      if (cents != null) row.dispatchedAcres += cents / 100;
    }
  }
}

export function computeFieldOverviewAnalytics(
  fields: FieldMaster[],
  options: FieldOverviewAnalyticsOptions = {},
): FieldOverviewAnalytics {
  const registered = emptyStage();
  const planted = emptyStage();
  const rouged = emptyStage();
  const registeredNotPlanted = emptyStage();
  const plantedNotRouged = emptyStage();
  const rougedNoStripTests = emptyStage();

  const stationMap = new Map<string, FieldOverviewBreakdownRow>();
  const officerMap = new Map<string, FieldOverviewBreakdownRow>();
  const varietyMap = new Map<string, FieldOverviewBreakdownRow>();
  const sizeMap = new Map<string, FieldOverviewBreakdownRow>();
  const varietySizeMaps = new Map<
    string,
    { name: string; sizes: Map<string, FieldOverviewBreakdownRow> }
  >();

  const varietyFieldIds = new Map<string, Set<string>>();
  const sizeFieldIds = new Map<string, Set<string>>();
  const varietyPlantedNotRouged = new Map<string, Set<string>>();
  const varietyRougedNoStrip = new Map<string, Set<string>>();
  const sizePlantedNotRouged = new Map<string, Set<string>>();
  const sizeRougedNoStrip = new Map<string, Set<string>>();
  const varietySizeFieldIds = new Map<string, Set<string>>();
  const varietySizePlantedNotRouged = new Map<string, Set<string>>();
  const varietySizeRougedNoStrip = new Map<string, Set<string>>();

  for (const field of fields) {
    const registeredAcres = toAcresNumber(field.acres);
    const plantedAcres = sumPlantedAcres(field);
    const hasPlantation = field.plantations.length > 0;
    const hasRouging = field.rougings.length > 0;
    const hasStripTests = field.stripTestGroups.length > 0;

    bumpStage(registered, registeredAcres);

    if (hasPlantation) {
      bumpStage(planted, plantedAcres);
    }
    if (hasRouging) {
      bumpStage(rouged, plantedAcres);
    }

    if (!hasPlantation) {
      bumpStage(registeredNotPlanted, registeredAcres);
    } else if (!hasRouging) {
      bumpStage(plantedNotRouged, plantedAcres);
    } else if (!hasStripTests) {
      bumpStage(rougedNoStripTests, plantedAcres);
    }

    const station = placeKey(field.farmer.station);

    applyFieldBreakdown(
      ensureRow(stationMap, station.id, station.name),
      registeredAcres,
      plantedAcres,
      hasPlantation,
      hasRouging,
      hasStripTests,
    );
    applyFieldBreakdown(
      ensureRow(officerMap, field.assignedOfficer.id, field.assignedOfficer.name),
      registeredAcres,
      plantedAcres,
      hasPlantation,
      hasRouging,
      hasStripTests,
    );

    for (const plantation of field.plantations) {
      const acres = toAcresNumber(plantation.acresPlanted);
      const varietyId = plantation.variety.id;
      const sizeId = plantation.size.id;
      const varietySizeKey = `${varietyId}::${sizeId}`;

      applyPlantationBreakdown(
        ensureRow(varietyMap, varietyId, plantation.variety.name),
        varietyFieldIds,
        varietyPlantedNotRouged,
        varietyRougedNoStrip,
        varietyId,
        field.id,
        registeredAcres,
        acres,
        hasRouging,
        hasStripTests,
      );

      applyPlantationBreakdown(
        ensureRow(sizeMap, sizeId, plantation.size.name),
        sizeFieldIds,
        sizePlantedNotRouged,
        sizeRougedNoStrip,
        sizeId,
        field.id,
        registeredAcres,
        acres,
        hasRouging,
        hasStripTests,
      );

      const varietyBucket = varietySizeMaps.get(varietyId) ?? {
        name: plantation.variety.name,
        sizes: new Map<string, FieldOverviewBreakdownRow>(),
      };
      varietyBucket.name = plantation.variety.name;
      varietySizeMaps.set(varietyId, varietyBucket);

      applyPlantationBreakdown(
        ensureRow(varietyBucket.sizes, sizeId, plantation.size.name),
        varietySizeFieldIds,
        varietySizePlantedNotRouged,
        varietySizeRougedNoStrip,
        varietySizeKey,
        field.id,
        registeredAcres,
        acres,
        hasRouging,
        hasStripTests,
      );
    }
  }

  if (options.dispatches?.length && options.seedSizes) {
    applyDispatchedAcres(
      fields,
      options.dispatches,
      options.seedSizes,
      stationMap,
      officerMap,
      varietyMap,
      sizeMap,
      varietySizeMaps,
    );
  }

  const byVarietySizes = [...varietySizeMaps.entries()]
    .map(([id, bucket]) => ({
      id,
      name: bucket.name,
      bySize: sortBreakdown([...bucket.sizes.values()]),
      plantedAcres: [...bucket.sizes.values()].reduce((sum, row) => sum + row.plantedAcres, 0),
    }))
    .sort((a, b) => b.plantedAcres - a.plantedAcres || a.name.localeCompare(b.name))
    .map(({ id, name, bySize }) => ({ id, name, bySize }));

  return {
    registered,
    planted,
    rouged,
    registeredNotPlanted,
    plantedNotRouged,
    rougedNoStripTests,
    byStation: sortBreakdown([...stationMap.values()]),
    byOfficer: sortBreakdown([...officerMap.values()]),
    byVariety: sortBreakdown([...varietyMap.values()]),
    bySize: sortBreakdown([...sizeMap.values()]),
    byVarietySizes,
  };
}
