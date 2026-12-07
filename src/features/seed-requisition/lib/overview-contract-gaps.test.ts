import { describe, expect, it } from 'vitest';
import type { SeedContract, SeedContractRequisition } from '@/features/seed-contract/types';
import {
  extraBagRows,
  remainingContractRows,
} from '@/features/seed-requisition/lib/overview-contract-gaps';

function requisition(
  overrides: Partial<SeedContractRequisition> & { id: string },
): SeedContractRequisition {
  return {
    contractId: 'contract-1',
    deliveryDate: '2026-02-01',
    acres: null,
    bags: null,
    status: 'APPROVED',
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
      family: { id: 'family-1', name: 'Family' },
    },
    variety: { id: 'variety-a', name: 'Jyoti' },
    expectedSize: null,
    requisitions: [],
    ...overrides,
  };
}

describe('remainingContractRows', () => {
  it('keeps contracts where the farmer requested less than was contracted', () => {
    const rows = remainingContractRows([
      contract({
        id: 'partial',
        farmer: {
          id: 'farmer-b',
          name: 'Bala',
          station: { id: 'station-a', name: 'Alpha' },
          family: null,
        },
        requestedBags: 40,
        requisitions: [requisition({ id: '1', bags: 15 }), requisition({ id: '2', bags: 10 })],
      }),
      contract({
        id: 'matched',
        requestedAcres: '2.00',
        requisitions: [requisition({ id: '3', acres: '2.00' })],
      }),
      contract({
        id: 'untouched',
        farmer: {
          id: 'farmer-a',
          name: 'Asha',
          station: { id: 'station-a', name: 'Alpha' },
          family: null,
        },
        variety: { id: 'variety-b', name: 'Pukhraj' },
        requestedAcres: '3.50',
      }),
    ]);

    expect(rows.map((row) => row.id)).toEqual(['untouched', 'partial']);
    expect(rows[1]).toMatchObject({
      contractedBags: 40,
      requestedBags: 25,
      remainingBags: 15,
      contractedAcres: null,
      requestedAcres: null,
      remainingAcres: null,
    });
    expect(rows[0]).toMatchObject({
      contractedAcres: '3.50',
      requestedAcres: '0.00',
      remainingAcres: '3.50',
    });
  });
});

describe('extraBagRows', () => {
  it('lists every requisition that records bags beside the contracted quantity', () => {
    const rows = extraBagRows([
      contract({
        id: 'contract-1',
        requestedBags: 10,
        requestedAcres: '2.00',
        requisitions: [
          requisition({ id: 'bags', bags: 8, status: 'PENDING' }),
          requisition({ id: 'acres', acres: '1.00' }),
        ],
      }),
    ]);

    expect(rows).toEqual([
      expect.objectContaining({
        id: 'bags',
        requestedBags: 8,
        contractedBags: 10,
        contractedAcres: '2.00',
        status: 'PENDING',
      }),
    ]);
  });
});
