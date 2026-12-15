import { describe, expect, it } from 'vitest';
import type { FieldMaster } from '@/features/field-operations/fields/types';
import type { SeedDispatch, SeedDispatchStop } from '@/features/seed-dispatch/types';
import {
  computeFieldOverviewAnalytics,
  UNKNOWN_PLACE_NAME,
} from './compute-field-overview-analytics';

function plantation(
  overrides: Partial<FieldMaster['plantations'][number]> & {
    id: string;
    acresPlanted: string;
    variety: { id: string; name: string };
    size: { id: string; name: string };
  },
): FieldMaster['plantations'][number] {
  return {
    bagCount: 1,
    startDate: '2026-01-01',
    endDate: null,
    mediaUrls: null,
    remarks: null,
    createdAt: '2026-01-01',
    updatedAt: '2026-01-01',
    contract: null,
    createdBy: { id: 'u', name: 'U', email: 'u@example.com' },
    ...overrides,
  };
}

function field(overrides: Partial<FieldMaster> = {}): FieldMaster {
  return {
    id: 'field-1',
    name: 'Field A',
    geoLocation: null,
    acres: '10.000',
    createdAt: '2026-01-01',
    updatedAt: '2026-01-01',
    farmer: {
      id: 'farmer-1',
      name: 'Farmer',
      accountNumber: 'A1',
      station: { id: 's1', name: 'Station One' },
    },
    assignedOfficer: {
      id: 'officer-1',
      name: 'Officer One',
      email: 'o1@example.com',
      role: 'FIELD_OFFICER',
    },
    plantations: [],
    irrigations: [],
    dehaulmings: [],
    rougings: [],
    stripTestGroups: [],
    fieldVisits: [],
    ...overrides,
  };
}

function stop(
  overrides: Partial<SeedDispatchStop> & {
    id: string;
    contract: SeedDispatchStop['contract'];
    sizeLines: SeedDispatchStop['sizeLines'];
  },
): SeedDispatchStop {
  return {
    status: 'PENDING',
    otpSentAt: null,
    otpVerifiedAt: null,
    receivedAt: null,
    receivedById: null,
    requisition: null,
    ...overrides,
  };
}

function dispatch(
  overrides: Partial<SeedDispatch> & {
    id: string;
    status: SeedDispatch['status'];
    dispatchRequisitions: SeedDispatchStop[];
  },
): SeedDispatch {
  return {
    toLocation: 'Station One',
    dispatchDate: '2026-03-01',
    truckNumber: 'UK01',
    driverMobile: null,
    manualGatePassNumber: null,
    weightSlipNumber: null,
    grossWeight: null,
    tareWeight: null,
    netWeight: null,
    remarks: null,
    createdBy: null,
    createdAt: '2026-03-01T00:00:00.000Z',
    updatedAt: '2026-03-01T00:00:00.000Z',
    ...overrides,
  };
}

function contractRef(overrides: {
  id: string;
  farmerId?: string;
  stationId?: string;
  stationName?: string;
  varietyId?: string;
  varietyName?: string;
}): SeedDispatchStop['contract'] {
  return {
    id: overrides.id,
    status: 'APPROVED',
    requestedBags: null,
    requestedAcres: null,
    fulfilledBags: 0,
    fulfilledAcres: '0',
    requisitionDate: null,
    contractDate: '2026-01-01',
    engContractUrl: null,
    hindiContractUrl: null,
    remarks: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    farmer: {
      id: overrides.farmerId ?? 'farmer-1',
      name: 'Farmer',
      station: {
        id: overrides.stationId ?? 's1',
        name: overrides.stationName ?? 'Station One',
      },
      family: null,
    },
    variety: {
      id: overrides.varietyId ?? 'var-a',
      name: overrides.varietyName ?? 'Variety A',
    },
    expectedSize: null,
    createdBy: { id: 'u', name: 'U', email: 'u@example.com' },
  };
}

describe('computeFieldOverviewAnalytics', () => {
  it('classifies pipeline gaps and sums acres', () => {
    const analytics = computeFieldOverviewAnalytics([
      field({ id: 'unplanted', acres: '4' }),
      field({
        id: 'planted-only',
        acres: '8',
        plantations: [
          plantation({
            id: 'p1',
            acresPlanted: '5',
            variety: { id: 'var-a', name: 'Variety A' },
            size: { id: 'size-s', name: 'Small' },
          }),
        ],
      }),
      field({
        id: 'rouged-no-strip',
        acres: '6',
        plantations: [
          plantation({
            id: 'p2',
            acresPlanted: '6',
            variety: { id: 'var-b', name: 'Variety B' },
            size: { id: 'size-l', name: 'Large' },
          }),
        ],
        rougings: [
          {
            id: 'r1',
            startDate: '2026-02-01',
            endDate: null,
            virusInfectedPlantsRemoved: null,
            offVarietyTypeRemoval: null,
            mediaUrls: null,
            remarks: null,
            createdAt: '2026-02-01',
            updatedAt: '2026-02-01',
            createdBy: { id: 'u', name: 'U', email: 'u@example.com' },
          },
        ],
      }),
    ]);

    expect(analytics.registered).toEqual({ fieldCount: 3, acres: 18 });
    expect(analytics.planted).toEqual({ fieldCount: 2, acres: 11 });
    expect(analytics.rouged).toEqual({ fieldCount: 1, acres: 6 });
    expect(analytics.registeredNotPlanted).toEqual({ fieldCount: 1, acres: 4 });
    expect(analytics.plantedNotRouged).toEqual({ fieldCount: 1, acres: 5 });
    expect(analytics.rougedNoStripTests).toEqual({ fieldCount: 1, acres: 6 });
    expect(analytics.byVariety.map((row) => row.name)).toEqual(['Variety B', 'Variety A']);
    expect(analytics.bySize[0]?.name).toBe('Large');
    expect(analytics.byVarietySizes.map((row) => row.name)).toEqual(['Variety B', 'Variety A']);
    expect(analytics.byVarietySizes[0]?.bySize).toEqual([
      expect.objectContaining({
        id: 'size-l',
        name: 'Large',
        fieldCount: 1,
        registeredAcres: 6,
        dispatchedAcres: 0,
        plantedAcres: 6,
        rougedAcres: 6,
        rougedNoStripTests: expect.objectContaining({ fieldCount: 1, acres: 6 }),
      }),
    ]);
    expect(analytics.byVarietySizes[1]?.bySize).toEqual([
      expect.objectContaining({
        id: 'size-s',
        name: 'Small',
        fieldCount: 1,
        registeredAcres: 8,
        plantedAcres: 5,
        plantedNotRouged: expect.objectContaining({ fieldCount: 1, acres: 5 }),
      }),
    ]);
  });

  it('nests multiple sizes under the same variety and counts registered acres per size', () => {
    const analytics = computeFieldOverviewAnalytics([
      field({
        id: 'field-multi',
        acres: '12',
        plantations: [
          plantation({
            id: 'p1',
            acresPlanted: '7',
            variety: { id: 'var-a', name: 'B101' },
            size: { id: 'size-s', name: 'Small' },
          }),
          plantation({
            id: 'p2',
            acresPlanted: '3',
            variety: { id: 'var-a', name: 'B101' },
            size: { id: 'size-l', name: 'Large' },
          }),
        ],
      }),
    ]);

    expect(analytics.byVarietySizes).toHaveLength(1);
    expect(analytics.byVarietySizes[0]?.name).toBe('B101');
    expect(analytics.byVarietySizes[0]?.bySize.map((row) => row.name)).toEqual([
      'Small',
      'Large',
    ]);
    expect(analytics.byVarietySizes[0]?.bySize[0]).toMatchObject({
      plantedAcres: 7,
      registeredAcres: 12,
    });
    expect(analytics.byVarietySizes[0]?.bySize[1]).toMatchObject({
      plantedAcres: 3,
      registeredAcres: 12,
    });
  });

  it('buckets missing station as Unknown', () => {
    const analytics = computeFieldOverviewAnalytics([
      field({
        farmer: {
          id: 'farmer-2',
          name: 'Farmer',
          accountNumber: 'A2',
          station: null,
        },
      }),
    ]);

    expect(analytics.byStation[0]?.name).toBe(UNKNOWN_PLACE_NAME);
  });

  it('adds dispatched acres including in-transit and excluding nullified dispatches', () => {
    const fields = [
      field({
        id: 'field-a',
        acres: '10',
        farmer: {
          id: 'farmer-1',
          name: 'Farmer',
          accountNumber: 'A1',
          station: { id: 's1', name: 'Station One' },
        },
        plantations: [
          plantation({
            id: 'p1',
            acresPlanted: '5',
            variety: { id: 'var-a', name: 'Variety A' },
            size: { id: 'size-s', name: 'Small' },
          }),
        ],
      }),
    ];

    const seedSizes = [{ varietyId: 'var-a', name: 'Small', seedBagsPerAcre: 5 }];

    const dispatches = [
      dispatch({
        id: 'd-delivered',
        status: 'DELIVERED',
        dispatchRequisitions: [
          stop({
            id: 'stop-1',
            contract: contractRef({ id: 'c1' }),
            sizeLines: [
              {
                id: 'line-1',
                bagQuantity: 10,
                facility: { id: 'f1', name: 'Store' },
                size: { id: 'size-s', name: 'Small' },
                generation: { id: 'g1', name: 'G1' },
              },
            ],
          }),
        ],
      }),
      dispatch({
        id: 'd-transit',
        status: 'IN_TRANSIT',
        dispatchRequisitions: [
          stop({
            id: 'stop-2',
            contract: contractRef({ id: 'c1' }),
            sizeLines: [
              {
                id: 'line-2',
                bagQuantity: 5,
                facility: { id: 'f1', name: 'Store' },
                size: { id: 'size-s', name: 'Small' },
                generation: { id: 'g1', name: 'G1' },
              },
            ],
          }),
        ],
      }),
      dispatch({
        id: 'd-null',
        status: 'NULL',
        dispatchRequisitions: [
          stop({
            id: 'stop-3',
            contract: contractRef({ id: 'c1' }),
            sizeLines: [
              {
                id: 'line-3',
                bagQuantity: 100,
                facility: { id: 'f1', name: 'Store' },
                size: { id: 'size-s', name: 'Small' },
                generation: { id: 'g1', name: 'G1' },
              },
            ],
          }),
        ],
      }),
    ];

    const analytics = computeFieldOverviewAnalytics(fields, { dispatches, seedSizes });

    // 10/5 + 5/5 = 2 + 1 = 3 acres; nullified 100 bags ignored
    expect(analytics.byStation[0]).toMatchObject({
      id: 's1',
      dispatchedAcres: 3,
      registeredAcres: 10,
    });
    expect(analytics.byOfficer[0]).toMatchObject({
      id: 'officer-1',
      dispatchedAcres: 3,
    });
    expect(analytics.byVarietySizes[0]?.bySize[0]).toMatchObject({
      name: 'Small',
      registeredAcres: 10,
      dispatchedAcres: 3,
    });
  });

  it('attributes farmer dispatched acres to every officer with a field for that farmer', () => {
    const fields = [
      field({
        id: 'field-o1',
        acres: '4',
        assignedOfficer: {
          id: 'officer-1',
          name: 'Officer One',
          email: 'o1@example.com',
          role: 'FIELD_OFFICER',
        },
        plantations: [
          plantation({
            id: 'p1',
            acresPlanted: '4',
            variety: { id: 'var-a', name: 'Variety A' },
            size: { id: 'size-s', name: 'Small' },
          }),
        ],
      }),
      field({
        id: 'field-o2',
        acres: '6',
        assignedOfficer: {
          id: 'officer-2',
          name: 'Officer Two',
          email: 'o2@example.com',
          role: 'FIELD_OFFICER',
        },
        plantations: [
          plantation({
            id: 'p2',
            acresPlanted: '6',
            variety: { id: 'var-a', name: 'Variety A' },
            size: { id: 'size-s', name: 'Small' },
          }),
        ],
      }),
    ];

    const analytics = computeFieldOverviewAnalytics(fields, {
      seedSizes: [{ varietyId: 'var-a', name: 'Small', seedBagsPerAcre: 10 }],
      dispatches: [
        dispatch({
          id: 'd1',
          status: 'DELIVERED',
          dispatchRequisitions: [
            stop({
              id: 'stop-1',
              contract: contractRef({ id: 'c1', farmerId: 'farmer-1' }),
              sizeLines: [
                {
                  id: 'line-1',
                  bagQuantity: 20,
                  facility: { id: 'f1', name: 'Store' },
                  size: { id: 'size-s', name: 'Small' },
                  generation: { id: 'g1', name: 'G1' },
                },
              ],
            }),
          ],
        }),
      ],
    });

    expect(analytics.byOfficer.find((row) => row.id === 'officer-1')?.dispatchedAcres).toBe(2);
    expect(analytics.byOfficer.find((row) => row.id === 'officer-2')?.dispatchedAcres).toBe(2);
  });
});
