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
    expect(analytics.byVarietySizes.map((row) => row.name)).toEqual(['Variety B', 'Variety A']);
    expect(analytics.byVarietySizes[0]?.bySize).toEqual([
      expect.objectContaining({
        id: 'size-l',
        name: 'Large',
        fieldCount: 1,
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
        plantedAcres: 5,
        plantedNotRouged: expect.objectContaining({ fieldCount: 1, acres: 5 }),
      }),
    ]);
  });

  it('nests multiple sizes under the same variety', () => {
    const analytics = computeFieldOverviewAnalytics([
      field({
        id: 'field-multi',
        acres: '12',
        plantations: [
          {
            id: 'p1',
            bagCount: 1,
            acresPlanted: '7',
            startDate: '2026-01-01',
            endDate: null,
            mediaUrls: null,
            remarks: null,
            createdAt: '2026-01-01',
            updatedAt: '2026-01-01',
            variety: { id: 'var-a', name: 'B101' },
            size: { id: 'size-s', name: 'Small' },
            contract: null,
            createdBy: { id: 'u', name: 'U', email: 'u@example.com' },
          },
          {
            id: 'p2',
            bagCount: 1,
            acresPlanted: '3',
            startDate: '2026-01-01',
            endDate: null,
            mediaUrls: null,
            remarks: null,
            createdAt: '2026-01-01',
            updatedAt: '2026-01-01',
            variety: { id: 'var-a', name: 'B101' },
            size: { id: 'size-l', name: 'Large' },
            contract: null,
            createdBy: { id: 'u', name: 'U', email: 'u@example.com' },
          },
        ],
      }),
    ]);

    expect(analytics.byVarietySizes).toHaveLength(1);
    expect(analytics.byVarietySizes[0]?.name).toBe('B101');
    expect(analytics.byVarietySizes[0]?.bySize.map((row) => row.name)).toEqual([
      'Small',
      'Large',
    ]);
    expect(analytics.byVarietySizes[0]?.bySize[0]?.plantedAcres).toBe(7);
    expect(analytics.byVarietySizes[0]?.bySize[1]?.plantedAcres).toBe(3);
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
});
