import { describe, expect, it } from 'vitest';
import {
  computeContractedArea,
  sumContractedAreaRows,
} from '@/features/seed-contract/lib/contracted-area';
import type { SeedContract } from '@/features/seed-contract/types';

function contract(overrides: Partial<SeedContract> & { id: string }): SeedContract {
  return {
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
    createdBy: { id: 'user-1', name: 'User One', email: 'user@example.com' },
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    farmer: {
      id: 'farmer-1',
      name: 'Farmer',
      station: { id: 'station-a', name: 'Alpha' },
      family: null,
    },
    variety: { id: 'variety-a', name: 'Jyoti' },
    expectedSize: null,
    requisitions: [],
    ...overrides,
  };
}

describe('computeContractedArea', () => {
  it('sums acres in hundredths and treats missing quantities as zero', () => {
    const analytics = computeContractedArea([
      contract({ id: '1', requestedAcres: '1.10', requestedBags: 4 }),
      contract({ id: '2', requestedAcres: '2.20', requestedBags: null }),
      contract({ id: '3', requestedAcres: null, requestedBags: 1 }),
      contract({ id: '4', requestedAcres: 'not-a-number', requestedBags: 2 }),
    ]);

    expect(analytics.total).toEqual({ acres: '3.30', bags: 7 });
  });

  it('splits totals by status and groups station and variety rows', () => {
    const analytics = computeContractedArea([
      contract({
        id: '1',
        status: 'APPROVED',
        requestedAcres: '5.00',
        requestedBags: 10,
        farmer: {
          id: 'farmer-1',
          name: 'Farmer',
          station: { id: 'station-b', name: 'Beta' },
          family: null,
        },
        variety: { id: 'variety-b', name: 'Chipsona' },
      }),
      contract({
        id: '2',
        status: 'PENDING',
        requestedAcres: '1.50',
        requestedBags: 3,
        farmer: {
          id: 'farmer-2',
          name: 'Farmer',
          station: { id: 'station-b', name: 'Beta' },
          family: null,
        },
        variety: { id: 'variety-a', name: 'Jyoti' },
      }),
      contract({
        id: '3',
        status: 'REJECTED',
        requestedAcres: '0.25',
        requestedBags: 1,
      }),
      contract({
        id: '4',
        status: 'APPROVED',
        requestedAcres: null,
        requestedBags: null,
        farmer: {
          id: 'farmer-3',
          name: 'Farmer',
          station: { id: 'station-c', name: 'Cedar' },
          family: null,
        },
        variety: { id: 'variety-c', name: 'Atlantic' },
      }),
    ]);

    expect(analytics.byStatus.APPROVED).toEqual({ acres: '5.00', bags: 10 });
    expect(analytics.byStatus.PENDING).toEqual({ acres: '1.50', bags: 3 });
    expect(analytics.byStatus.REJECTED).toEqual({ acres: '0.25', bags: 1 });
    expect(analytics.total).toEqual({ acres: '6.75', bags: 14 });

    expect(analytics.stations.map((row) => row.name)).toEqual(['Beta', 'Alpha', 'Cedar']);
    expect(analytics.stations[0]).toMatchObject({
      id: 'station-b',
      total: { acres: '6.50', bags: 13 },
      byStatus: {
        APPROVED: { acres: '5.00', bags: 10 },
        PENDING: { acres: '1.50', bags: 3 },
        REJECTED: { acres: '0.00', bags: 0 },
      },
    });
    expect(analytics.stations[2]).toMatchObject({
      id: 'station-c',
      total: { acres: '0.00', bags: 0 },
    });

    expect(analytics.varieties.map((row) => [row.name, row.total.acres])).toEqual([
      ['Chipsona', '5.00'],
      ['Jyoti', '1.75'],
      ['Atlantic', '0.00'],
    ]);

    expect(sumContractedAreaRows(analytics.stations)).toEqual({
      total: analytics.total,
      byStatus: analytics.byStatus,
    });
    expect(sumContractedAreaRows(analytics.varieties)).toEqual({
      total: analytics.total,
      byStatus: analytics.byStatus,
    });
  });

  it('returns zero totals for an empty row list', () => {
    expect(sumContractedAreaRows([])).toEqual({
      total: { acres: '0.00', bags: 0 },
      byStatus: {
        APPROVED: { acres: '0.00', bags: 0 },
        PENDING: { acres: '0.00', bags: 0 },
        REJECTED: { acres: '0.00', bags: 0 },
      },
    });
  });

  it('sorts equal acre totals by name', () => {
    const analytics = computeContractedArea([
      contract({
        id: '1',
        requestedAcres: '2.00',
        farmer: {
          id: 'farmer-1',
          name: 'Farmer',
          station: { id: 'station-z', name: 'Zeta' },
          family: null,
        },
      }),
      contract({
        id: '2',
        requestedAcres: '2.00',
        farmer: {
          id: 'farmer-2',
          name: 'Farmer',
          station: { id: 'station-m', name: 'Maple' },
          family: null,
        },
      }),
    ]);

    expect(analytics.stations.map((row) => row.name)).toEqual(['Maple', 'Zeta']);
  });
});
