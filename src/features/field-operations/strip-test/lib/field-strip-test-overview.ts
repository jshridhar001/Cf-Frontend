import type { StripTest, StripTestGroup } from '@/features/field-operations/strip-test/types';
import {
  type StripSizeShare,
  type StripTestSummary,
  summarizeStripTests,
} from '@/features/field-view/lib/strip-test-summary';

export type FieldStripTestOverviewMetrics = {
  areaM2: number;
  sizeSegmentCount: number;
  tubers: number;
  weightKg: number;
  sizes: StripSizeShare[];
  below50WeightPct: number | null;
  above50WeightPct: number | null;
  bagsPerAcre: number | null;
  expectedBags: number | null;
  expectedKg: number | null;
};

export type FieldStripTestOverviewRow = FieldStripTestOverviewMetrics & {
  id: string;
  farmerId: string;
  farmerName: string;
  stationName: string;
  fieldId: string;
  fieldName: string;
  acres: number | null;
};

export const FIELD_OVERVIEW_SORT_COLUMNS = [
  'farmerName',
  'stationName',
  'fieldName',
  'acres',
  'areaM2',
  'sizeSegmentCount',
  'tubers',
  'weightKg',
  'below50WeightPct',
  'above50WeightPct',
  'bagsPerAcre',
  'expectedBags',
  'expectedKg',
] as const;

export type FieldOverviewSortColumn = (typeof FIELD_OVERVIEW_SORT_COLUMNS)[number];

export type FieldOverviewSort = {
  column: FieldOverviewSortColumn;
  direction: 'asc' | 'desc';
};

export const DEFAULT_FIELD_OVERVIEW_SORT: FieldOverviewSort = {
  column: 'farmerName',
  direction: 'asc',
};

function toSummaryStrips(strips: StripTest[]) {
  return strips.map((strip) => ({
    type: strip.type,
    stripLength: strip.stripLength,
    stripWidth: strip.stripWidth,
    tuberRecords: strip.tuberRecords.map((record) => ({
      id: record.id,
      stripTestId: strip.id,
      tuberSizeId: record.tuberSize.id,
      quantity: record.quantity,
      weightKg: record.weightKg,
      tuberSize: record.tuberSize,
    })),
  }));
}

function sizeMixPercents(summary: StripTestSummary) {
  if (!(summary.totalWeightKg > 0) || summary.sizes.length === 0) {
    return { below50WeightPct: null, above50WeightPct: null };
  }

  const unclassified = summary.sizes.some(
    (size) => size.tuberSizeId !== 'below-50' && size.tuberSizeId !== 'above-50',
  );
  if (unclassified) {
    return { below50WeightPct: null, above50WeightPct: null };
  }

  return {
    below50WeightPct: summary.sizes.find((size) => size.tuberSizeId === 'below-50')?.sharePct ?? 0,
    above50WeightPct: summary.sizes.find((size) => size.tuberSizeId === 'above-50')?.sharePct ?? 0,
  };
}

function metricsFromSummary(summary: StripTestSummary): FieldStripTestOverviewMetrics {
  return {
    areaM2: summary.areaM2,
    sizeSegmentCount: summary.sizeSegmentCount,
    tubers: summary.totalTubers,
    weightKg: summary.totalWeightKg,
    sizes: summary.sizes,
    ...sizeMixPercents(summary),
    bagsPerAcre: summary.bagsPerAcre,
    expectedBags: summary.expectedBags,
    expectedKg: summary.expectedKg,
  };
}

function sumKnown(values: Array<number | null>) {
  const known = values.filter((value): value is number => value != null);
  if (known.length === 0) return null;
  return known.reduce((total, value) => total + value, 0);
}

function acresValue(value: string | number | null | undefined) {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0 ? amount : null;
}

export function summarizeFieldStripTests(
  strips: StripTest[],
  fieldAcres: number | string | null | undefined,
): FieldStripTestOverviewMetrics {
  return metricsFromSummary(summarizeStripTests(toSummaryStrips(strips), fieldAcres));
}

function preDehaulmingStrips(groups: StripTestGroup[]) {
  return groups.flatMap((group) =>
    group.stripTests.filter((strip) => strip.type === 'PRE_DEHAULMING'),
  );
}

export function fieldStripTestOverviewRows(groups: StripTestGroup[]): FieldStripTestOverviewRow[] {
  const fields = new Map<
    string,
    {
      farmerId: string;
      farmerName: string;
      stationName: string;
      fieldId: string;
      fieldName: string;
      acres: string;
      strips: StripTest[];
    }
  >();

  for (const group of groups) {
    const strips = group.stripTests.filter((strip) => strip.type === 'PRE_DEHAULMING');
    if (strips.length === 0) continue;

    const existing = fields.get(group.field.id);
    if (existing) {
      existing.strips.push(...strips);
      continue;
    }

    fields.set(group.field.id, {
      farmerId: group.field.farmer.id,
      farmerName: group.field.farmer.name,
      stationName: group.field.farmer.station.name,
      fieldId: group.field.id,
      fieldName: group.field.name,
      acres: group.field.acres,
      strips: [...strips],
    });
  }

  return [...fields.values()]
    .map((field) => ({
      id: field.fieldId,
      farmerId: field.farmerId,
      farmerName: field.farmerName,
      stationName: field.stationName,
      fieldId: field.fieldId,
      fieldName: field.fieldName,
      acres: acresValue(field.acres),
      ...summarizeFieldStripTests(field.strips, field.acres),
    }))
    .sort((left, right) => {
      const farmer = left.farmerName.localeCompare(right.farmerName);
      return farmer !== 0 ? farmer : left.fieldName.localeCompare(right.fieldName);
    });
}

export function totalFieldStripTestOverview(
  groups: StripTestGroup[],
): FieldStripTestOverviewMetrics {
  const rows = fieldStripTestOverviewRows(groups);
  const pooled = summarizeFieldStripTests(preDehaulmingStrips(groups), null);

  return {
    ...pooled,
    expectedBags: sumKnown(rows.map((row) => row.expectedBags)),
    expectedKg: sumKnown(rows.map((row) => row.expectedKg)),
  };
}

export function totalFieldStripTestOverviewAcres(rows: FieldStripTestOverviewRow[]) {
  return sumKnown(rows.map((row) => row.acres));
}

function compareText(left: string, right: string) {
  return left.localeCompare(right);
}

function compareNullableNumber(
  left: number | null,
  right: number | null,
  direction: 'asc' | 'desc',
) {
  if (left == null && right == null) return 0;
  if (left == null) return 1;
  if (right == null) return -1;
  return direction === 'asc' ? left - right : right - left;
}

function compareRows(
  left: FieldStripTestOverviewRow,
  right: FieldStripTestOverviewRow,
  sort: FieldOverviewSort,
) {
  const column = sort.column;
  let result = 0;

  if (column === 'farmerName' || column === 'stationName' || column === 'fieldName') {
    result = compareText(left[column], right[column]);
    if (sort.direction === 'desc') result = -result;
  } else {
    result = compareNullableNumber(left[column], right[column], sort.direction);
  }

  if (result !== 0) return result;

  const farmer = compareText(left.farmerName, right.farmerName);
  return farmer !== 0 ? farmer : compareText(left.fieldName, right.fieldName);
}

export function sortFieldStripTestOverviewRows(
  rows: FieldStripTestOverviewRow[],
  sort: FieldOverviewSort = DEFAULT_FIELD_OVERVIEW_SORT,
) {
  return [...rows].sort((left, right) => compareRows(left, right, sort));
}

export function nextFieldOverviewSort(
  current: FieldOverviewSort,
  column: FieldOverviewSortColumn,
): FieldOverviewSort {
  if (current.column !== column) {
    return { column, direction: 'asc' };
  }

  return { column, direction: current.direction === 'asc' ? 'desc' : 'asc' };
}

export function formatOverviewMeasure(value: number) {
  return value.toFixed(3).replace(/\.?0+$/, '');
}

export function formatOverviewPercent(value: number | null) {
  return value == null ? null : `${value.toFixed(1)}%`;
}
