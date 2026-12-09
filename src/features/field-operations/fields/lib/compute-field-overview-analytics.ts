import type { FieldMaster } from '@/features/field-operations/fields/types';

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

function emptyStage(): FieldStageTotals {
  return { fieldCount: 0, acres: 0 };
}

function emptyBreakdownRow(id: string, name: string): FieldOverviewBreakdownRow {
  return {
    id,
    name,
    fieldCount: 0,
    registeredAcres: 0,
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
  acres: number,
  hasRouging: boolean,
  hasStripTests: boolean,
) {
  if (bumpDistinctFieldCount(fieldIds, seenKey, fieldId)) {
    row.fieldCount += 1;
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

export function computeFieldOverviewAnalytics(fields: FieldMaster[]): FieldOverviewAnalytics {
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
        acres,
        hasRouging,
        hasStripTests,
      );
    }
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
