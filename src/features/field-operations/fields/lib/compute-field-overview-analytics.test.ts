import { describe, expect, it } from 'vitest';
import type { FieldMaster } from '@/features/field-operations/fields/types';
import {
  computeFieldOverviewAnalytics,
  UNKNOWN_PLACE_NAME,
} from './compute-field-overview-analytics';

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
      village: { id: 'v1', name: 'Village One' },
      district: { id: 'd1', name: 'District One' },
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

describe('computeFieldOverviewAnalytics', () => {
  it('classifies pipeline gaps and sums acres', () => {
    const analytics = computeFieldOverviewAnalytics([
      field({ id: 'unplanted', acres: '4' }),
      field({
        id: 'planted-only',
        acres: '8',
        plantations: [
          {
            id: 'p1',
            bagCount: 1,
            acresPlanted: '5',
            startDate: '2026-01-01',
            endDate: null,
            mediaUrls: null,
            remarks: null,
            createdAt: '2026-01-01',
            updatedAt: '2026-01-01',
            variety: { id: 'var-a', name: 'Variety A' },
            size: { id: 'size-s', name: 'Small' },
            contract: null,
            createdBy: { id: 'u', name: 'U', email: 'u@example.com' },
          },
        ],
      }),
      field({
        id: 'rouged-no-strip',
        acres: '6',
        plantations: [
          {
            id: 'p2',
            bagCount: 2,
            acresPlanted: '6',
            startDate: '2026-01-01',
            endDate: null,
            mediaUrls: null,
            remarks: null,
            createdAt: '2026-01-01',
            updatedAt: '2026-01-01',
            variety: { id: 'var-b', name: 'Variety B' },
            size: { id: 'size-l', name: 'Large' },
            contract: null,
            createdBy: { id: 'u', name: 'U', email: 'u@example.com' },
          },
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
  });

  it('buckets missing village and district as Unknown', () => {
    const analytics = computeFieldOverviewAnalytics([
      field({
        farmer: {
          id: 'farmer-2',
          name: 'Farmer',
          accountNumber: 'A2',
          village: null,
          district: null,
        },
      }),
    ]);

    expect(analytics.byVillage[0]?.name).toBe(UNKNOWN_PLACE_NAME);
    expect(analytics.byDistrict[0]?.name).toBe(UNKNOWN_PLACE_NAME);
  });
});
