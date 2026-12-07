import { describe, expect, it } from 'vitest';
import type { SeedContract, SeedContractRequisition } from '@/features/seed-contract/types';
import {
  computeSeedContractAnalytics,
  limitStationsByAcres,
  OTHER_STATION_ID,
} from './compute-seed-contract-analytics';

let counter = 0;

function requisition(overrides: Partial<SeedContractRequisition> = {}): SeedContractRequisition {
  counter += 1;
  return {
    id: `req-${counter}`,
    contractId: 'c',
    deliveryDate: '2026-01-01',
    acres: null,
    bags: null,
    status: 'APPROVED',
    approvedById: null,
    rejectedById: null,
    rejectionRemarks: null,
    approvedAt: null,
    rejectedAt: null,
    createdAt: '2026-01-01',
    createdBy: null,
    ...overrides,
  };
}

function contract(
  overrides: Partial<Omit<SeedContract, 'farmer' | 'variety'>> & {
    stationId?: string;
    varietyId?: string;
    farmerId?: string;
    familyId?: string | null;
  } = {},
): SeedContract {
  counter += 1;
  const {
    stationId = 'S1',
    varietyId = 'V1',
    farmerId = 'F1',
    familyId = null,
    ...rest
  } = overrides;
  return {
    id: `contract-${counter}`,
    status: 'APPROVED',
    requestedBags: null,
    requestedAcres: '10',
    fulfilledBags: 0,
    fulfilledAcres: '0',
    requisitionDate: null,
    contractDate: '2026-01-01',
    engContractUrl: null,
    hindiContractUrl: null,
    remarks: null,
    createdBy: { id: 'u', name: 'User', email: 'u@example.com' },
    createdAt: '2026-01-01',
    updatedAt: '2026-01-01',
    farmer: {
      id: farmerId,
      name: farmerId,
      station: { id: stationId, name: stationId },
      family: familyId ? { id: familyId, name: familyId } : null,
    },
    variety: { id: varietyId, name: varietyId },
    expectedSize: null,
    requisitions: [requisition()],
    ...rest,
  };
}

describe('computeSeedContractAnalytics', () => {
  it('excludes rejected contracts from every total', () => {
    const result = computeSeedContractAnalytics([
      contract({ requestedAcres: '10' }),
      contract({ status: 'REJECTED', requestedAcres: '99', stationId: 'S2' }),
    ]);

    expect(result.totals.contracts).toBe(1);
    expect(result.totals.rejected).toBe(1);
    expect(result.totals.acres).toBe(10);
    expect(result.stations.map((station) => station.id)).toEqual(['S1']);
  });

  it('keeps acre-based and bag-based contracts apart', () => {
    const result = computeSeedContractAnalytics([
      contract({ requestedAcres: '12.5', fulfilledAcres: '5' }),
      contract({
        requestedAcres: null,
        requestedBags: 40,
        fulfilledBags: 10,
        requisitions: [
          requisition({ bags: 25 }),
          requisition({ bags: 10, status: 'REJECTED' }),
          requisition({ bags: 5, status: 'PENDING' }),
        ],
      }),
    ]);

    expect(result.totals.acres).toBe(12.5);
    expect(result.totals.dispatchedAcres).toBe(5);
    expect(result.totals.dispatchProgressPct).toBeCloseTo(40);
    expect(result.extraBags).toMatchObject({
      contracts: 1,
      requested: 40,
      scheduled: 30,
      dispatched: 10,
    });
    expect(result.extraBags.dispatchedPct).toBeCloseTo(25);
  });

  it('does not count dispatched bags of acre-based contracts as extra bags', () => {
    const result = computeSeedContractAnalytics([
      contract({ requestedAcres: '10', fulfilledBags: 200 }),
    ]);

    expect(result.extraBags.dispatched).toBe(0);
    expect(result.extraBagStations).toEqual([]);
    expect(result.topExtraBagStation).toBeNull();
  });

  it('groups acres by station and variety with shares', () => {
    const result = computeSeedContractAnalytics([
      contract({ stationId: 'A', varietyId: 'Kufri', requestedAcres: '30', farmerId: 'f1' }),
      contract({ stationId: 'A', varietyId: 'Pukhraj', requestedAcres: '10', farmerId: 'f2' }),
      contract({ stationId: 'B', varietyId: 'Kufri', requestedAcres: '60', farmerId: 'f3' }),
    ]);

    expect(result.stations.map((station) => station.id)).toEqual(['B', 'A']);
    const stationA = result.stations.find((station) => station.id === 'A');
    expect(stationA?.acres).toBe(40);
    expect(stationA?.farmers).toBe(2);
    expect(stationA?.acresSharePct).toBeCloseTo(40);
    expect(stationA?.acresByVariety).toEqual({ Kufri: 30, Pukhraj: 10 });
    expect(result.varieties[0]).toMatchObject({ id: 'Kufri', acres: 90, farmers: 2 });
  });

  it('ranks the station with the most extra bags first', () => {
    const result = computeSeedContractAnalytics([
      contract({ stationId: 'A', requestedAcres: null, requestedBags: 20 }),
      contract({ stationId: 'B', requestedAcres: null, requestedBags: 80 }),
      contract({ stationId: 'B', requestedAcres: null, requestedBags: 10 }),
      contract({ stationId: 'C', requestedAcres: '5' }),
    ]);

    expect(result.extraBagStations.map((station) => station.id)).toEqual(['B', 'A']);
    expect(result.topExtraBagStation?.requestedBags).toBe(90);
  });

  it('counts unique farmers and family groups and guards bad numbers', () => {
    const result = computeSeedContractAnalytics([
      contract({ farmerId: 'f1', familyId: 'fam', requestedAcres: 'abc' }),
      contract({ farmerId: 'f1', familyId: 'fam', requestedAcres: '4' }),
      contract({ farmerId: 'f2', familyId: 'fam', requestedAcres: '6' }),
    ]);

    expect(result.totals.farmers).toBe(2);
    expect(result.totals.familyGroups).toBe(1);
    expect(result.totals.acres).toBe(10);
  });

  it('flags contracts needing attention', () => {
    const result = computeSeedContractAnalytics([
      contract({ requestedAcres: null, requestedBags: null, requisitions: [] }),
      contract({ status: 'PENDING' }),
    ]);

    expect(result.attention.map((finding) => [finding.id, finding.count])).toEqual([
      ['no-quantity', 1],
      ['no-requisitions', 1],
      ['pending', 1],
    ]);
  });

  it('returns zeroed totals for an empty list', () => {
    const result = computeSeedContractAnalytics([]);
    expect(result.totals.contracts).toBe(0);
    expect(result.totals.dispatchProgressPct).toBe(0);
    expect(result.extraBags.dispatchedPct).toBe(0);
  });
});

describe('limitStationsByAcres', () => {
  it('folds the tail into an Other row and skips stations without acres', () => {
    const contracts = [
      ...Array.from({ length: 5 }, (_, index) =>
        contract({ stationId: `S${index}`, requestedAcres: String(50 - index) }),
      ),
      contract({ stationId: 'bags-only', requestedAcres: null, requestedBags: 10 }),
    ];
    const { stations } = computeSeedContractAnalytics(contracts);
    const limited = limitStationsByAcres(stations, 3);

    expect(limited).toHaveLength(3);
    expect(limited.at(-1)?.id).toBe(OTHER_STATION_ID);
    expect(limited.at(-1)?.acres).toBe(48 + 47 + 46);
  });
});
