import { describe, expect, it } from 'vitest';
import {
  computeProfileStats,
  filterContractsByFarmers,
  percentOf,
  scopeDispatchesToFarmers,
} from '@/features/farmers/profile/lib/profile-stats';
import type { FieldMaster } from '@/features/field-operations/fields/types';
import type { SeedContract } from '@/features/seed-contract/types';
import type { SeedDispatch, SeedDispatchStop } from '@/features/seed-dispatch/types';

function contract(
  id: string,
  farmerId: string,
  overrides: Partial<SeedContract> = {},
): SeedContract {
  return {
    id,
    status: 'APPROVED',
    requestedBags: 100,
    requestedAcres: '10.50',
    fulfilledBags: 40,
    fulfilledAcres: '4.25',
    requisitionDate: null,
    contractDate: '2026-01-01',
    engContractUrl: null,
    hindiContractUrl: null,
    remarks: null,
    createdById: 'user-1',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    farmer: {
      id: farmerId,
      name: farmerId,
      station: { id: 's', name: 'S' },
      family: null,
    },
    variety: { id: 'v', name: 'Jyoti' },
    expectedSize: null,
    requisitions: [],
    ...overrides,
  };
}

function stop(
  id: string,
  farmerId: string,
  status: 'PENDING' | 'RECEIVED',
  bags: number[],
): SeedDispatchStop {
  const base = contract('c', farmerId);
  return {
    id,
    status,
    otpSentAt: null,
    otpVerifiedAt: null,
    receivedAt: null,
    receivedById: null,
    contract: {
      ...base,
      farmer: base.farmer,
      variety: base.variety,
    },
    requisition: null,
    sizeLines: bags.map((bagQuantity, index) => ({
      id: `${id}-${index}`,
      bagQuantity,
      facility: { id: 'f', name: 'F' },
      size: { id: 'z', name: 'Goli' },
      generation: { id: 'g', name: 'G1' },
    })),
  };
}

function dispatch(
  id: string,
  status: SeedDispatch['status'],
  stops: SeedDispatchStop[],
): SeedDispatch {
  return {
    id,
    toLocation: 'Agra',
    status,
    dispatchDate: null,
    truckNumber: 'UP-80',
    driverMobile: null,
    manualGatePassNumber: null,
    weightSlipNumber: null,
    grossWeight: null,
    tareWeight: null,
    netWeight: null,
    remarks: null,
    createdById: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    dispatchRequisitions: stops,
  };
}

function field(id: string, farmerId: string, acres: string): FieldMaster {
  return {
    id,
    name: id,
    geoLocation: null,
    acres,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    farmer: { id: farmerId, name: farmerId, accountNumber: '1' },
    assignedOfficer: { id: 'o', name: 'O', email: 'o@x.com', role: 'FIELD_OFFICER' },
    plantations: [],
    irrigations: [],
    dehaulmings: [],
    rougings: [],
    stripTestGroups: [],
    fieldVisits: [],
  };
}

describe('filterContractsByFarmers', () => {
  it('keeps only contracts of the requested farmers', () => {
    const contracts = [contract('1', 'a'), contract('2', 'b'), contract('3', 'c')];
    expect(filterContractsByFarmers(contracts, ['a', 'c']).map((item) => item.id)).toEqual([
      '1',
      '3',
    ]);
  });
});

describe('scopeDispatchesToFarmers', () => {
  it('drops other farmers stops and empty dispatches', () => {
    const shared = dispatch('d1', 'IN_TRANSIT', [
      stop('s1', 'a', 'PENDING', [5]),
      stop('s2', 'b', 'PENDING', [7]),
    ]);
    const other = dispatch('d2', 'DELIVERED', [stop('s3', 'b', 'RECEIVED', [3])]);

    const scoped = scopeDispatchesToFarmers([shared, other], ['a']);

    expect(scoped).toHaveLength(1);
    expect(scoped[0].stops.map((item) => item.id)).toEqual(['s1']);
  });
});

describe('computeProfileStats', () => {
  it('aggregates contracts, requisitions, dispatches and fields', () => {
    const contracts = [
      contract('1', 'a', {
        requisitions: [
          {
            id: 'r1',
            contractId: '1',
            deliveryDate: '2026-02-01',
            acres: null,
            bags: 10,
            status: 'PENDING',
            approvedById: null,
            rejectedById: null,
            rejectionRemarks: null,
            approvedAt: null,
            rejectedAt: null,
            createdAt: '2026-01-02T00:00:00.000Z',
          },
          {
            id: 'r2',
            contractId: '1',
            deliveryDate: '2026-02-02',
            acres: null,
            bags: 5,
            status: 'APPROVED',
            approvedById: null,
            rejectedById: null,
            rejectionRemarks: null,
            approvedAt: null,
            rejectedAt: null,
            createdAt: '2026-01-02T00:00:00.000Z',
          },
        ],
      }),
      contract('2', 'a', { requestedBags: null, requestedAcres: '1.10' }),
    ];
    const dispatches = scopeDispatchesToFarmers(
      [
        dispatch('d1', 'IN_TRANSIT', [stop('s1', 'a', 'PENDING', [5, 5])]),
        dispatch('d2', 'DELIVERED', [stop('s2', 'a', 'RECEIVED', [20])]),
      ],
      ['a'],
    );
    const fields = [field('f1', 'a', '2.50'), field('f2', 'a', '1.25')];

    const stats = computeProfileStats({ contracts, dispatches, fields });

    expect(stats.contracts).toBe(2);
    expect(stats.contractedBags).toBe(100);
    expect(stats.contractedAcres).toBe('11.60');
    expect(stats.fulfilledBags).toBe(80);
    expect(stats.requisitions).toEqual({ total: 2, pending: 1, approved: 1, rejected: 0 });
    expect(stats.dispatches).toEqual({
      total: 2,
      inTransit: 1,
      dispatchedBags: 30,
      deliveredBags: 20,
    });
    expect(stats.fields).toEqual({ count: 2, acres: '3.75' });
  });
});

describe('percentOf', () => {
  it('clamps and handles empty denominators', () => {
    expect(percentOf(5, 0)).toBe(0);
    expect(percentOf(50, 200)).toBe(25);
    expect(percentOf(300, 200)).toBe(100);
  });
});
