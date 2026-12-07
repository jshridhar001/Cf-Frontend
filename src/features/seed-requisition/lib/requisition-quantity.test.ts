import { describe, expect, it } from 'vitest';
import type { SeedContract, SeedContractRequisition } from '@/features/seed-contract/types';
import {
  computeRequisitionedArea,
  contractRemainders,
  sumRequisitionAcres,
  sumRequisitionBags,
} from '@/features/seed-requisition/lib/requisition-quantity';
import type { SeedRequisition } from '@/features/seed-requisition/types';

function requisition(overrides: Partial<SeedRequisition> & { id: string }): SeedRequisition {
  return {
    deliveryDate: '2026-02-01T00:00:00.000Z',
    acres: null,
    bags: null,
    status: 'PENDING',
    approvedById: null,
    rejectedById: null,
    rejectionRemarks: null,
    approvedAt: null,
    rejectedAt: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    createdBy: null,
    contract: {
      id: 'contract-1',
      status: 'PENDING',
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
    },
    ...overrides,
  };
}

describe('sumRequisitionAcres / sumRequisitionBags', () => {
  it('sums acres in hundredths and ignores missing quantities', () => {
    const rows = [
      requisition({ id: '1', acres: '1.10' }),
      requisition({ id: '2', acres: '2.20' }),
      requisition({ id: '3', bags: 5 }),
      requisition({ id: '4', acres: 'nope' }),
    ];

    expect(sumRequisitionAcres(rows)).toBe('3.30');
    expect(sumRequisitionBags(rows)).toBe(5);
  });
});

function contractRequisition(
  overrides: Partial<SeedContractRequisition> & { id: string },
): SeedContractRequisition {
  return {
    contractId: 'contract-1',
    deliveryDate: '2026-02-01',
    acres: null,
    bags: null,
    status: 'PENDING',
    approvedById: null,
    rejectedById: null,
    rejectionRemarks: null,
    approvedAt: null,
    rejectedAt: null,
    createdAt: '2026-01-15T00:00:00.000Z',
    createdBy: null,
    ...overrides,
  };
}

function seedContract(overrides: Partial<SeedContract> & { id: string }): SeedContract {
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

describe('contractRemainders', () => {
  it('subtracts non-rejected requisitions on a contract from the contracted quantity', () => {
    const remainders = contractRemainders([
      seedContract({
        id: 'contract-bags',
        requestedBags: 40,
        requisitions: [
          contractRequisition({ id: '1', bags: 15 }),
          contractRequisition({ id: '2', bags: 10 }),
          contractRequisition({ id: 'rejected', bags: 5, status: 'REJECTED' }),
        ],
      }),
      seedContract({
        id: 'contract-acres',
        requestedAcres: '5.00',
        requisitions: [
          contractRequisition({ id: '3', acres: '1.25' }),
          contractRequisition({ id: '4', acres: '1.10' }),
        ],
      }),
    ]);

    expect(remainders.get('contract-bags')).toEqual({ bags: 15, acres: null });
    expect(remainders.get('contract-acres')).toEqual({ bags: null, acres: '2.65' });
  });

  it('keeps a negative remainder when requests exceed the contract', () => {
    const remainders = contractRemainders([
      seedContract({
        id: 'contract-1',
        requestedBags: 10,
        requestedAcres: '1.00',
        requisitions: [
          contractRequisition({ id: '1', bags: 12 }),
          contractRequisition({ id: '2', acres: '1.50' }),
        ],
      }),
    ]);

    expect(remainders.get('contract-1')).toEqual({ bags: -2, acres: '-0.50' });
  });

  it('leaves the full contracted quantity when the farmer has not requested', () => {
    const remainders = contractRemainders([
      seedContract({ id: 'contract-open', requestedBags: 20, requestedAcres: '3.50' }),
    ]);

    expect(remainders.get('contract-open')).toEqual({ bags: 20, acres: '3.50' });
  });
});

describe('computeRequisitionedArea', () => {
  it('splits totals by status and groups by station and variety', () => {
    const analytics = computeRequisitionedArea([
      requisition({ id: '1', status: 'APPROVED', acres: '2.00' }),
      requisition({ id: '2', status: 'PENDING', bags: 10 }),
      requisition({
        id: '3',
        status: 'REJECTED',
        acres: '1.00',
        contract: {
          ...requisition({ id: 'x' }).contract,
          farmer: {
            id: 'farmer-2',
            name: 'Other',
            station: { id: 'station-b', name: 'Beta' },
            family: null,
          },
          variety: { id: 'variety-b', name: 'Pukhraj' },
        },
      }),
    ]);

    expect(analytics.total).toEqual({ acres: '3.00', bags: 10 });
    expect(analytics.byStatus.APPROVED).toEqual({ acres: '2.00', bags: 0 });
    expect(analytics.byStatus.PENDING).toEqual({ acres: '0.00', bags: 10 });
    expect(analytics.byStatus.REJECTED).toEqual({ acres: '1.00', bags: 0 });
    expect(analytics.stations.map((row) => row.name)).toEqual(['Alpha', 'Beta']);
    expect(analytics.varieties.map((row) => row.name)).toEqual(['Jyoti', 'Pukhraj']);
  });
});
