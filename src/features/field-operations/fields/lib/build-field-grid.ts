import type {
  FieldMaster,
  FieldMasterDehaulming,
  FieldMasterIrrigation,
  FieldMasterPlantation,
  FieldMasterRouging,
  FieldMasterStripTest,
  FieldMasterTuberRecord,
  FieldMasterVisit,
} from '@/features/field-operations/fields/types';

/**
 * Lays one field out as a block of display rows, the same way the CF master report lays a field
 * across plantation, irrigation, rouging, dehaulming, strip test, tuber, and visit lanes.
 * Pre-dehaulming and post-dehaulming strips are separate lanes, so each type lines up with its own tubers.
 */

export type StripTestKind = 'PRE_DEHAULMING' | 'POST_DEHAULMING';

export type FieldStrip = {
  groupName: string;
  strip: FieldMasterStripTest;
};

export type FieldTuber = {
  strip: FieldStrip;
  tuber: FieldMasterTuberRecord;
};

export type FieldLaneItems = {
  field: FieldMaster;
  plantation: FieldMasterPlantation;
  irrigation: FieldMasterIrrigation;
  rouging: FieldMasterRouging;
  dehaulming: FieldMasterDehaulming;
  stripTestPre: FieldStrip;
  tuberPre: FieldTuber;
  stripTestPost: FieldStrip;
  tuberPost: FieldTuber;
  fieldVisit: FieldMasterVisit;
};

export type FieldLaneId = keyof FieldLaneItems;

export type FieldPlacement<T> =
  | { kind: 'start'; span: number; item: T }
  | { kind: 'covered' }
  | { kind: 'empty'; span: number };

export type FieldGrid = {
  height: number;
  lanes: { [K in FieldLaneId]: FieldPlacement<FieldLaneItems[K]>[] };
};

type SpanItem<T> = { item: T; span: number };

function atLeastOne(value: number) {
  return Math.max(1, value);
}

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}

export function fieldStrips(field: FieldMaster, kind?: StripTestKind): FieldStrip[] {
  return field.stripTestGroups.flatMap((group) =>
    group.stripTests
      .filter((strip) => kind == null || strip.type === kind)
      .map((strip) => ({ groupName: group.name, strip })),
  );
}

function stripSpan(strip: FieldStrip) {
  return atLeastOne(strip.strip.tuberRecords.length);
}

function stripsHeight(strips: FieldStrip[]) {
  return sum(strips.map(stripSpan));
}

export function fieldBlockHeight(field: FieldMaster) {
  return Math.max(
    1,
    field.plantations.length,
    field.irrigations.length,
    field.rougings.length,
    field.dehaulmings.length,
    stripsHeight(fieldStrips(field, 'PRE_DEHAULMING')),
    stripsHeight(fieldStrips(field, 'POST_DEHAULMING')),
    field.fieldVisits.length,
  );
}

function emptyLane<T>(height: number): FieldPlacement<T>[] {
  return Array.from({ length: height }, (): FieldPlacement<T> => ({ kind: 'covered' }));
}

/** Places items from `start` toward `end`. Leftover rows become one blank cell. */
function place<T>(lane: FieldPlacement<T>[], start: number, end: number, items: SpanItem<T>[]) {
  let cursor = start;
  for (const { item, span } of items) {
    lane[cursor] = { kind: 'start', span, item };
    for (let offset = 1; offset < span; offset += 1) {
      lane[cursor + offset] = { kind: 'covered' };
    }
    cursor += span;
  }
  if (cursor < end) {
    lane[cursor] = { kind: 'empty', span: end - cursor };
    for (let row = cursor + 1; row < end; row += 1) {
      lane[row] = { kind: 'covered' };
    }
  }
}

function placeStrips(
  grid: FieldGrid,
  stripLane: 'stripTestPre' | 'stripTestPost',
  tuberLane: 'tuberPre' | 'tuberPost',
  strips: FieldStrip[],
) {
  const stripItems: SpanItem<FieldStrip>[] = [];
  let stripRow = 0;
  for (const strip of strips) {
    const span = stripSpan(strip);
    stripItems.push({ item: strip, span });
    place(
      grid.lanes[tuberLane],
      stripRow,
      stripRow + span,
      strip.strip.tuberRecords.map((tuber) => ({ item: { strip, tuber }, span: 1 })),
    );
    stripRow += span;
  }
  place(grid.lanes[stripLane], 0, grid.height, stripItems);
  if (stripRow < grid.height) {
    place(grid.lanes[tuberLane], stripRow, grid.height, []);
  }
}

export function buildFieldGrid(field: FieldMaster): FieldGrid {
  const height = fieldBlockHeight(field);

  const grid: FieldGrid = {
    height,
    lanes: {
      field: emptyLane(height),
      plantation: emptyLane(height),
      irrigation: emptyLane(height),
      rouging: emptyLane(height),
      dehaulming: emptyLane(height),
      stripTestPre: emptyLane(height),
      tuberPre: emptyLane(height),
      stripTestPost: emptyLane(height),
      tuberPost: emptyLane(height),
      fieldVisit: emptyLane(height),
    },
  };

  const rows = <T>(items: T[]) => items.map((item) => ({ item, span: 1 }));

  place(grid.lanes.field, 0, height, [{ item: field, span: height }]);
  place(grid.lanes.plantation, 0, height, rows(field.plantations));
  place(grid.lanes.irrigation, 0, height, rows(field.irrigations));
  place(grid.lanes.rouging, 0, height, rows(field.rougings));
  place(grid.lanes.dehaulming, 0, height, rows(field.dehaulmings));
  placeStrips(grid, 'stripTestPre', 'tuberPre', fieldStrips(field, 'PRE_DEHAULMING'));
  placeStrips(grid, 'stripTestPost', 'tuberPost', fieldStrips(field, 'POST_DEHAULMING'));
  place(grid.lanes.fieldVisit, 0, height, rows(field.fieldVisits));

  return grid;
}
