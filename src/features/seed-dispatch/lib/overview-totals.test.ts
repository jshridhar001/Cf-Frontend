import { describe, expect, it } from 'vitest';
import type { SeedContract, SeedContractRequisition } from '@/features/seed-contract/types';
import {
  dispatchOverviewTotals,
  overviewGenerations,
} from '@/features/seed-dispatch/lib/overview-totals';
import type { SeedDispatch, SeedDispatchStop } from '@/features/seed-dispatch/types';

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
    createdById: 'user-1',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    farmer: {
      id: 'farmer-1',
      name: 'Asha',
      station: { id: 'station-bazpur', name: 'Bazpur' },
      family: { id: 'family-1', name: 'Sharma' },
    },
    variety: { id: 'variety-jyoti', name: 'Jyoti' },
    expectedSize: null,
    requisitions: [],
    ...overrides,
  };
}

function stop(id: string, contractId: string, quantities: number[]): SeedDispatchStop {
  return {
    id,
    status: 'PENDING',
    otpSentAt: null,
    otpVerifiedAt: null,
    receivedAt: null,
    receivedById: null,
    contract: { id: contractId } as SeedDispatchStop['contract'],
    requisition: null,
    sizeLines: quantities.map((bagQuantity, index) => ({
      id: `${id}-line-${index}`,
      bagQuantity,
      facility: { id: 'facility-1', name: 'Cold store' },
      size: { id: 'size-1', name: 'Large' },
      generation: { id: 'generation-1', name: 'G1' },
    })),
  };
}

function dispatch(id: string, stops: SeedDispatchStop[]): SeedDispatch {
  return {
    id,
    toLocation: 'Bazpur',
    status: 'IN_TRANSIT',
    dispatchDate: '2026-03-01',
    truckNumber: 'UK01',
    driverMobile: null,
    manualGatePassNumber: null,
    weightSlipNumber: null,
    grossWeight: null,
    tareWeight: null,
    netWeight: null,
    remarks: null,
    createdById: null,
    createdAt: '2026-03-01T00:00:00.000Z',
    updatedAt: '2026-03-01T00:00:00.000Z',
    dispatchRequisitions: stops,
  };
}

describe('dispatchOverviewTotals', () => {
  it('keeps a contract that was never dispatched and leaves its unused unit blank', () => {
    const rows = dispatchOverviewTotals(
      [
        contract({
          id: 'bags-only',
          requestedBags: 40,
        }),
      ],
      [],
    );

    expect(rows.byFarmer).toEqual([
      expect.objectContaining({
        id: 'farmer-1',
        name: 'Asha',
        detail: 'Bazpur · Sharma',
        contractedBags: 40,
        contractedAcres: null,
        requestedBags: null,
        requestedAcres: null,
        dispatchedBags: 0,
      }),
    ]);
    expect(rows.byStation[0]).toMatchObject({ id: 'station-bazpur', dispatchedBags: 0 });
    expect(rows.byVariety[0]).toMatchObject({ id: 'variety-jyoti', dispatchedBags: 0 });
  });

  it('counts every requisition status and adds each stop once for the same contract', () => {
    const rows = dispatchOverviewTotals(
      [
        contract({
          id: 'contract-1',
          requestedBags: 30,
          requisitions: [
            requisition({ id: 'pending', bags: 5, status: 'PENDING' }),
            requisition({ id: 'approved', bags: 7, status: 'APPROVED' }),
            requisition({ id: 'rejected', bags: 3, status: 'REJECTED' }),
          ],
        }),
      ],
      [
        dispatch('dispatch-1', [stop('stop-1', 'contract-1', [10, 4])]),
        dispatch('dispatch-2', [stop('stop-2', 'contract-1', [6])]),
      ],
    );

    expect(rows.byFarmer[0]).toMatchObject({
      contractedBags: 30,
      contractedAcres: null,
      requestedBags: 15,
      requestedAcres: null,
      dispatchedBags: 20,
    });
  });

  it('sums contracts under the same farmer, station, and variety', () => {
    const asha = contract({
      id: 'asha-bags',
      requestedBags: 10,
      requisitions: [requisition({ id: 'asha-request', bags: 4 })],
    });
    const bala = contract({
      id: 'bala-acres',
      requestedAcres: '2.50',
      farmer: {
        id: 'farmer-2',
        name: 'Bala',
        station: { id: 'station-bazpur', name: 'Bazpur' },
        family: null,
      },
      variety: { id: 'variety-pukhraj', name: 'Pukhraj' },
      requisitions: [requisition({ id: 'bala-request', acres: '1.25', contractId: 'bala-acres' })],
    });
    const ashaAgain = contract({
      id: 'asha-acres',
      requestedAcres: '3.00',
      variety: { id: 'variety-pukhraj', name: 'Pukhraj' },
      requisitions: [
        requisition({ id: 'asha-acres-request', acres: '1.00', contractId: 'asha-acres' }),
      ],
    });

    const rows = dispatchOverviewTotals(
      [bala, asha, ashaAgain],
      [
        dispatch('dispatch-1', [
          stop('stop-1', 'asha-bags', [8]),
          stop('stop-2', 'asha-acres', []),
        ]),
      ],
    );

    expect(rows.byFarmer.map((row) => row.name)).toEqual(['Asha', 'Bala']);
    expect(rows.byFarmer[0]).toMatchObject({
      contractedBags: 10,
      contractedAcres: '3.00',
      requestedBags: 4,
      requestedAcres: '1.00',
      dispatchedBags: 8,
    });
    expect(rows.byFarmer[1]).toMatchObject({
      detail: 'Bazpur',
      contractedBags: null,
      contractedAcres: '2.50',
      requestedBags: null,
      requestedAcres: '1.25',
      dispatchedBags: 0,
    });
    expect(rows.byStation).toEqual([
      expect.objectContaining({
        id: 'station-bazpur',
        name: 'Bazpur',
        detail: null,
        contractedBags: 10,
        contractedAcres: '5.50',
        requestedBags: 4,
        requestedAcres: '2.25',
        dispatchedBags: 8,
      }),
    ]);
    expect(rows.byVariety.map((row) => row.name)).toEqual(['Jyoti', 'Pukhraj']);
    expect(rows.byVariety[0]).toMatchObject({
      contractedBags: 10,
      contractedAcres: null,
      dispatchedBags: 8,
    });
    expect(rows.byVariety[1]).toMatchObject({
      contractedBags: null,
      contractedAcres: '5.50',
      requestedAcres: '2.25',
      dispatchedBags: 0,
    });
  });

  it('splits dispatched bags into ascending seed sizes and separate generations', () => {
    const smaller = stop('stop-1', 'asha', [12]);
    smaller.sizeLines[0] = {
      ...smaller.sizeLines[0],
      size: { id: 'size-28', name: '28-35' },
      generation: { id: 'generation-1', name: 'G1' },
    };
    const largerG2 = stop('stop-2', 'asha', [4]);
    largerG2.sizeLines[0] = {
      ...largerG2.sizeLines[0],
      size: { id: 'size-35', name: '35-45' },
      generation: { id: 'generation-2', name: 'G2' },
    };
    const largerG1 = stop('stop-3', 'bala', [9]);
    largerG1.sizeLines[0] = {
      ...largerG1.sizeLines[0],
      size: { id: 'size-35', name: '35-45' },
      generation: { id: 'generation-1', name: 'G1' },
    };

    const rows = dispatchOverviewTotals(
      [
        contract({ id: 'asha' }),
        contract({
          id: 'bala',
          farmer: {
            id: 'farmer-2',
            name: 'Bala',
            station: { id: 'station-bazpur', name: 'Bazpur' },
            family: null,
          },
        }),
      ],
      [dispatch('dispatch-1', [largerG2, smaller, largerG1])],
    );

    expect(overviewGenerations(rows.sizeColumns).map((generation) => generation.name)).toEqual([
      'G1',
      'G2',
    ]);
    expect(rows.sizeColumns.map((column) => column.name)).toEqual(['28-35', '35-45']);
    expect(rows.sizeColumns[1]?.generations.map((generation) => generation.generationName)).toEqual(
      ['G1', 'G2'],
    );
    expect(rows.byFarmer[0]?.dispatchedByColumn).toEqual({
      '28-35:G1': 12,
      '35-45:G2': 4,
    });
    expect(rows.byFarmer[1]?.dispatchedByColumn).toEqual({
      '35-45:G1': 9,
    });
    expect(rows.byStation[0]?.dispatchedByColumn).toEqual({
      '28-35:G1': 12,
      '35-45:G1': 9,
      '35-45:G2': 4,
    });
  });

  it('merges seed sizes and generations that share a name', () => {
    const first = stop('stop-1', 'asha', [6]);
    first.sizeLines[0] = {
      ...first.sizeLines[0],
      size: { id: 'size-a', name: '40-45' },
      generation: { id: 'generation-a', name: 'G2' },
    };
    const second = stop('stop-2', 'asha', [3]);
    second.sizeLines[0] = {
      ...second.sizeLines[0],
      size: { id: 'size-b', name: '40-45' },
      generation: { id: 'generation-b', name: 'G2' },
    };

    const rows = dispatchOverviewTotals(
      [contract({ id: 'asha' })],
      [dispatch('dispatch-1', [first, second])],
    );

    expect(rows.sizeColumns).toEqual([
      {
        id: '40-45',
        name: '40-45',
        generations: [{ id: '40-45:G2', generationId: 'G2', generationName: 'G2' }],
      },
    ]);
    expect(overviewGenerations(rows.sizeColumns)).toEqual([{ id: 'G2', name: 'G2' }]);
    expect(rows.byFarmer[0]?.dispatchedByColumn).toEqual({ '40-45:G2': 9 });
  });
});
