import { describe, expect, it } from 'vitest';
import {
  buildFarmerGrid,
  fieldHeight,
  type Placement,
} from '@/features/cf-report/lib/build-farmer-grid';
import type {
  CfContract,
  CfDispatch,
  CfFarmerEntry,
  CfField,
  CfPlantation,
  CfStripTest,
} from '@/features/cf-report/types';

function entry(overrides: Partial<CfFarmerEntry> = {}): CfFarmerEntry {
  return {
    farmer: {
      id: 'farmer-1',
      name: 'Amit Kumar',
      accountNumber: '1042',
      mobileNumber: '9999999999',
      status: 'ACTIVE',
      accountType: 'INDIVIDUAL',
      station: { id: 'station-1', name: 'Station A' },
      village: null,
      district: null,
      family: null,
    },
    seedContracted: [],
    seedRequisitions: [],
    seedDispatched: [],
    summary: {
      contracts: 0,
      contractedBags: null,
      contractedAcres: null,
      requisitionedBags: 0,
      requisitionedAcres: '0',
      rejectedRequisitions: 0,
      dispatchedBags: 0,
      dispatchedAcres: null,
      remainingBags: null,
      remainingAcres: null,
      remainingToRequestBags: null,
      remainingToRequestAcres: null,
      totalFields: 0,
      totalAcres: '0',
      totalAcresPlanted: '0',
    },
    fields: [],
    ...overrides,
  };
}

function contract(id: string): CfContract {
  return {
    contractId: id,
    contractDate: '2026-01-15T00:00:00.000Z',
    requisitionDate: null,
    variety: { id: 'variety-1', name: 'Variety One' },
    expectedSize: null,
    status: 'APPROVED',
    quantityUnit: 'BAGS',
    requestedBags: 10,
    requestedAcres: '1',
    fulfilledBags: 0,
    fulfilledAcres: '0',
    dispatchedBags: 0,
    dispatchedAcres: '0',
    remainingBags: 10,
    remainingAcres: '1',
    remainingToRequestBags: 10,
    remainingToRequestAcres: null,
    dispatchedSizes: [],
    remarks: null,
  };
}

function dispatch(id: string, lines: number): CfDispatch {
  return {
    dispatchId: id,
    dispatchRequisitionId: `${id}-stop`,
    contractId: 'c1',
    requisitionId: null,
    dispatchDate: '2026-02-01T00:00:00.000Z',
    status: 'DELIVERED',
    receiveStatus: 'RECEIVED',
    receivedAt: null,
    truckNumber: 'UP14 AB 1234',
    toLocation: 'Rampur',
    sizeLines: Array.from({ length: lines }, (_, index) => ({
      facility: 'Facility',
      size: `Size ${index}`,
      generation: 'G1',
      bags: 4,
    })),
    totalBags: lines * 4,
  };
}

function plantation(id: string, tasks: number): CfPlantation {
  return {
    plantationId: id,
    contractId: null,
    variety: 'Variety One',
    size: 'Size A',
    bagCount: 20,
    acresPlanted: '2.5',
    startDate: '2026-03-01',
    endDate: null,
    remarks: null,
    mediaUrls: [],
    scheduledTasks: Array.from({ length: tasks }, (_, index) => ({
      taskId: `${id}-task-${index}`,
      activityType: 'ROUGING',
      status: 'DONE',
      dueDate: '2026-03-05',
      startDate: '2026-03-05',
      endDate: '2026-03-05',
      completedAt: null,
    })),
  };
}

function stripTest(id: string, tubers: number): CfStripTest {
  return {
    stripTestId: id,
    groupId: 'g1',
    groupName: 'Group',
    type: 'PRE_DEHAULMING',
    startDate: '2026-04-01',
    endDate: '2026-04-01',
    stripLength: '10',
    stripWidth: '1',
    numberOfPlants: 20,
    stemsPerPlant: null,
    remarks: null,
    tubers: Array.from({ length: tubers }, (_, index) => ({
      tuberSize: `T${index}`,
      quantity: 5,
      weightKg: '1.5',
    })),
  };
}

function field(id: string, overrides: Partial<CfField> = {}): CfField {
  return {
    fieldId: id,
    name: id,
    acres: '2.5',
    geoLocation: null,
    assignedOfficer: { id: 'officer-1', name: 'Officer One' },
    plantations: [],
    irrigations: [],
    rougings: [],
    dehaulmings: [],
    stripTests: [],
    fieldVisits: [],
    ...overrides,
  };
}

function kinds(lane: Placement<unknown>[]): string[] {
  return lane.map((placement) =>
    placement.kind === 'covered' ? 'covered' : `${placement.kind}:${placement.span}`,
  );
}

describe('buildFarmerGrid', () => {
  it('gives an empty farmer a single row with blank section cells', () => {
    const grid = buildFarmerGrid(entry());

    expect(grid.height).toBe(1);
    expect(kinds(grid.lanes.farmer)).toEqual(['start:1']);
    expect(kinds(grid.lanes.summary)).toEqual(['start:1']);
    expect(kinds(grid.lanes.contract)).toEqual(['empty:1']);
    expect(kinds(grid.lanes.dispatchLine)).toEqual(['empty:1']);
    expect(kinds(grid.lanes.plantation)).toEqual(['empty:1']);
  });

  it('makes the farmer block as tall as its longest section', () => {
    const grid = buildFarmerGrid(
      entry({
        seedContracted: [contract('c1'), contract('c2'), contract('c3')],
        seedRequisitions: [],
      }),
    );

    expect(grid.height).toBe(3);
    expect(kinds(grid.lanes.farmer)).toEqual(['start:3', 'covered', 'covered']);
    expect(kinds(grid.lanes.contract)).toEqual(['start:1', 'start:1', 'start:1']);
    expect(kinds(grid.lanes.requisition)).toEqual(['empty:3', 'covered', 'covered']);
  });

  it('spans each dispatch over its size lines', () => {
    const grid = buildFarmerGrid(
      entry({ seedDispatched: [dispatch('d1', 2), dispatch('d2', 0), dispatch('d3', 1)] }),
    );

    expect(grid.height).toBe(4);
    expect(kinds(grid.lanes.dispatch)).toEqual(['start:2', 'covered', 'start:1', 'start:1']);
    expect(kinds(grid.lanes.dispatchLine)).toEqual(['start:1', 'start:1', 'empty:1', 'start:1']);
  });

  it('sizes a field by its tallest lane and nests tasks and tubers inside it', () => {
    const first = field('f1', {
      plantations: [plantation('p1', 3)],
      stripTests: [stripTest('s1', 2), stripTest('s2', 0)],
      irrigations: [
        {
          irrigationId: 'i1',
          cycleNumber: 1,
          startDate: '2026-03-10',
          endDate: '2026-03-10',
          remarks: null,
        },
      ],
    });
    const second = field('f2');

    expect(fieldHeight(first)).toBe(3);
    expect(fieldHeight(second)).toBe(1);

    const grid = buildFarmerGrid(entry({ fields: [first, second] }));

    expect(grid.height).toBe(4);
    expect(kinds(grid.lanes.field)).toEqual(['start:3', 'covered', 'covered', 'start:1']);
    expect(kinds(grid.lanes.plantation)).toEqual(['start:3', 'covered', 'covered', 'empty:1']);
    expect(kinds(grid.lanes.task)).toEqual(['start:1', 'start:1', 'start:1', 'empty:1']);
    expect(kinds(grid.lanes.stripTest)).toEqual(['start:2', 'covered', 'start:1', 'empty:1']);
    expect(kinds(grid.lanes.tuber)).toEqual(['start:1', 'start:1', 'empty:1', 'empty:1']);
    expect(kinds(grid.lanes.irrigation)).toEqual(['start:1', 'empty:2', 'covered', 'empty:1']);
    expect(kinds(grid.lanes.fieldVisit)).toEqual(['empty:3', 'covered', 'covered', 'empty:1']);
  });

  it('blanks the field lanes below the last field when another section is taller', () => {
    const grid = buildFarmerGrid(
      entry({
        seedContracted: [contract('c1'), contract('c2'), contract('c3')],
        fields: [field('f1')],
      }),
    );

    expect(grid.height).toBe(3);
    expect(kinds(grid.lanes.field)).toEqual(['start:1', 'empty:2', 'covered']);
    expect(kinds(grid.lanes.plantation)).toEqual(['empty:1', 'empty:2', 'covered']);
  });
});
