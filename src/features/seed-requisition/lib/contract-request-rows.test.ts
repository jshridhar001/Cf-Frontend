import { describe, expect, it } from 'vitest';
import type { SeedContract, SeedContractRequisition } from '@/features/seed-contract/types';
import {
  contractRequestRows,
  sumRequestRowAcres,
  sumRequestRowBags,
} from '@/features/seed-requisition/lib/contract-request-rows';

function requisition(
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

describe('contractRequestRows', () => {
  it('emits one row per requisition and one blank row when nothing was requested', () => {
    const rows = contractRequestRows([
      contract({
        id: 'contract-requested',
        requisitions: [
          requisition({ id: 'req-1', bags: 10 }),
          requisition({ id: 'req-2', bags: 5 }),
        ],
      }),
      contract({ id: 'contract-open', requestedBags: 20 }),
    ]);

    expect(rows.map((row) => [row.id, row.requisition?.id ?? null])).toEqual([
      ['req-1', 'req-1'],
      ['req-2', 'req-2'],
      ['contract-open', null],
    ]);
    expect(sumRequestRowBags(rows)).toBe(15);
    expect(sumRequestRowAcres(rows)).toBe('0.00');
  });
});
