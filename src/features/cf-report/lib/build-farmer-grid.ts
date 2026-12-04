import type {
  CfContract,
  CfDehaulming,
  CfDispatch,
  CfDispatchSizeLine,
  CfFarmerEntry,
  CfField,
  CfFieldVisit,
  CfIrrigation,
  CfPlantation,
  CfRequisition,
  CfRouging,
  CfScheduledTask,
  CfStripTest,
  CfStripTestTuber,
} from '@/features/cf-report/types';

/**
 * Lays one farmer out as a block of display rows.
 *
 * Every list on a farmer (contracts, requisitions, dispatches, fields, ...) is a "lane". Lanes
 * sit side by side, and each lane item covers one or more rows (`rowSpan`). Lanes can nest: a
 * dispatch spans its size lines, a plantation spans its scheduled tasks, a strip test spans its
 * tubers, and a field spans the tallest of its own lanes.
 */

export type LaneItems = {
  farmer: CfFarmerEntry;
  summary: CfFarmerEntry;
  contract: CfContract;
  requisition: { requisition: CfRequisition; contract: CfContract | undefined };
  dispatch: CfDispatch;
  dispatchLine: { dispatch: CfDispatch; line: CfDispatchSizeLine };
  field: CfField;
  plantation: { field: CfField; plantation: CfPlantation };
  task: { plantation: CfPlantation; task: CfScheduledTask };
  irrigation: CfIrrigation;
  rouging: CfRouging;
  dehaulming: CfDehaulming;
  stripTest: CfStripTest;
  tuber: { stripTest: CfStripTest; tuber: CfStripTestTuber };
  fieldVisit: CfFieldVisit;
};

export type LaneId = keyof LaneItems;

/**
 * What a lane contributes to one display row:
 * - `start`: an item begins here and covers `span` rows.
 * - `covered`: the row is already covered by a `start` above.
 * - `empty`: nothing to show; one blank cell covers `span` rows.
 */
export type Placement<T> =
  | { kind: 'start'; span: number; item: T }
  | { kind: 'covered' }
  | { kind: 'empty'; span: number };

export type FarmerGrid = {
  height: number;
  lanes: { [K in LaneId]: Placement<LaneItems[K]>[] };
};

type SpanItem<T> = { item: T; span: number };

const atLeastOne = (value: number) => Math.max(1, value);

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}

export function dispatchSpan(dispatch: CfDispatch) {
  return atLeastOne(dispatch.sizeLines.length);
}

export function plantationSpan(plantation: CfPlantation) {
  return atLeastOne(plantation.scheduledTasks.length);
}

export function stripTestSpan(stripTest: CfStripTest) {
  return atLeastOne(stripTest.tubers.length);
}

export function fieldHeight(field: CfField) {
  return Math.max(
    1,
    sum(field.plantations.map(plantationSpan)),
    field.irrigations.length,
    field.rougings.length,
    field.dehaulmings.length,
    sum(field.stripTests.map(stripTestSpan)),
    field.fieldVisits.length,
  );
}

export function farmerHeight(entry: CfFarmerEntry) {
  return Math.max(
    1,
    entry.seedContracted.length,
    entry.seedRequisitions.length,
    sum(entry.seedDispatched.map(dispatchSpan)),
    sum(entry.fields.map(fieldHeight)),
  );
}

function emptyLane<T>(height: number): Placement<T>[] {
  return Array.from({ length: height }, (): Placement<T> => ({ kind: 'covered' }));
}

/** Places `items` one after another between `start` and `end`; any leftover rows stay blank. */
function fillLane<T>(lane: Placement<T>[], start: number, end: number, items: SpanItem<T>[]) {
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

function single<T>(item: T, span: number): SpanItem<T>[] {
  return [{ item, span }];
}

export function buildFarmerGrid(entry: CfFarmerEntry): FarmerGrid {
  const height = farmerHeight(entry);

  const grid: FarmerGrid = {
    height,
    lanes: {
      farmer: emptyLane(height),
      summary: emptyLane(height),
      contract: emptyLane(height),
      requisition: emptyLane(height),
      dispatch: emptyLane(height),
      dispatchLine: emptyLane(height),
      field: emptyLane(height),
      plantation: emptyLane(height),
      task: emptyLane(height),
      irrigation: emptyLane(height),
      rouging: emptyLane(height),
      dehaulming: emptyLane(height),
      stripTest: emptyLane(height),
      tuber: emptyLane(height),
      fieldVisit: emptyLane(height),
    },
  };
  const { lanes } = grid;

  fillLane(lanes.farmer, 0, height, single(entry, height));
  fillLane(lanes.summary, 0, height, single(entry, height));

  fillLane(
    lanes.contract,
    0,
    height,
    entry.seedContracted.map((item) => ({ item, span: 1 })),
  );
  const contractsById = new Map(entry.seedContracted.map((item) => [item.contractId, item]));
  fillLane(
    lanes.requisition,
    0,
    height,
    entry.seedRequisitions.map((requisition) => ({
      item: { requisition, contract: contractsById.get(requisition.contractId) },
      span: 1,
    })),
  );

  // Dispatches span their size lines; the size lines sit on the same rows.
  let row = 0;
  const dispatchItems: SpanItem<CfDispatch>[] = [];
  for (const dispatch of entry.seedDispatched) {
    const span = dispatchSpan(dispatch);
    dispatchItems.push({ item: dispatch, span });
    fillLane(
      lanes.dispatchLine,
      row,
      row + span,
      dispatch.sizeLines.map((line) => ({ item: { dispatch, line }, span: 1 })),
    );
    row += span;
  }
  fillLane(lanes.dispatch, 0, height, dispatchItems);
  if (row < height) {
    lanes.dispatchLine[row] = { kind: 'empty', span: height - row };
  }

  // Fields stack down the farmer block; each field's own lanes live inside its rows.
  row = 0;
  const fieldItems: SpanItem<CfField>[] = [];
  const nestedEnd = (lane: Placement<unknown>[], from: number) => {
    if (from < height) {
      lane[from] = { kind: 'empty', span: height - from };
    }
  };
  for (const field of entry.fields) {
    const span = fieldHeight(field);
    const end = row + span;
    fieldItems.push({ item: field, span });

    let plantationRow = row;
    const plantationItems: SpanItem<{ field: CfField; plantation: CfPlantation }>[] = [];
    for (const plantation of field.plantations) {
      const plantationRows = plantationSpan(plantation);
      plantationItems.push({ item: { field, plantation }, span: plantationRows });
      fillLane(
        lanes.task,
        plantationRow,
        plantationRow + plantationRows,
        plantation.scheduledTasks.map((task) => ({ item: { plantation, task }, span: 1 })),
      );
      plantationRow += plantationRows;
    }
    fillLane(lanes.plantation, row, end, plantationItems);
    if (plantationRow < end) {
      lanes.task[plantationRow] = { kind: 'empty', span: end - plantationRow };
    }

    fillLane(
      lanes.irrigation,
      row,
      end,
      field.irrigations.map((item) => ({ item, span: 1 })),
    );
    fillLane(
      lanes.rouging,
      row,
      end,
      field.rougings.map((item) => ({ item, span: 1 })),
    );
    fillLane(
      lanes.dehaulming,
      row,
      end,
      field.dehaulmings.map((item) => ({ item, span: 1 })),
    );

    let stripTestRow = row;
    const stripTestItems: SpanItem<CfStripTest>[] = [];
    for (const stripTest of field.stripTests) {
      const stripTestRows = stripTestSpan(stripTest);
      stripTestItems.push({ item: stripTest, span: stripTestRows });
      fillLane(
        lanes.tuber,
        stripTestRow,
        stripTestRow + stripTestRows,
        stripTest.tubers.map((tuber) => ({ item: { stripTest, tuber }, span: 1 })),
      );
      stripTestRow += stripTestRows;
    }
    fillLane(lanes.stripTest, row, end, stripTestItems);
    if (stripTestRow < end) {
      lanes.tuber[stripTestRow] = { kind: 'empty', span: end - stripTestRow };
    }

    fillLane(
      lanes.fieldVisit,
      row,
      end,
      field.fieldVisits.map((item) => ({ item, span: 1 })),
    );

    row = end;
  }
  fillLane(lanes.field, 0, height, fieldItems);

  // Rows below the last field are blank in every field lane.
  if (row < height) {
    for (const lane of [
      lanes.plantation,
      lanes.task,
      lanes.irrigation,
      lanes.rouging,
      lanes.dehaulming,
      lanes.stripTest,
      lanes.tuber,
      lanes.fieldVisit,
    ]) {
      nestedEnd(lane, row);
    }
  }

  return grid;
}
