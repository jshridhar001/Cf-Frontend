import { describe, expect, it } from 'vitest';
import type { SeedContract, SeedContractRequisition } from '@/features/seed-contract/types';
import {
  buildAwaitingLots,
  partitionDeliveryLots,
  summarizeAwaitingLots,
} from '@/features/seed-dispatch/lib/awaiting-lots';
import type { SeedDispatch } from '@/features/seed-dispatch/types';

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
      family: null,
    },
    variety: { id: 'variety-a', name: 'Jyoti' },
    expectedSize: null,
    requisitions: [],
    ...overrides,
  };
}

function dispatch(overrides: Partial<SeedDispatch> & { id: string }): SeedDispatch {
  return {
    toLocation: 'Field',
    status: 'DELIVERED',
    dispatchDate: '2026-02-01',
    truckNumber: 'HR01',
    driverMobile: null,
    manualGatePassNumber: null,
    weightSlipNumber: null,
    grossWeight: null,
    tareWeight: null,
    netWeight: null,
    remarks: null,
    createdBy: null,
    createdAt: '2026-02-01T00:00:00.000Z',
    updatedAt: '2026-02-01T00:00:00.000Z',
    dispatchRequisitions: [],
    ...overrides,
  };
}

describe('buildAwaitingLots', () => {
  it('builds active and fulfilled lots from approved requisitions', () => {
    const contracts = [
      contract({
        id: 'contract-bags',
        requestedBags: 40,
        requisitions: [
          requisition({ id: 'req-1', bags: 15, status: 'APPROVED' }),
          requisition({ id: 'req-2', bags: 10, status: 'PENDING' }),
          requisition({ id: 'req-3', bags: 5, status: 'APPROVED', deliveryDate: '2026-03-01' }),
        ],
      }),
    ];

    const dispatches = [
      dispatch({
        id: 'dispatch-1',
        dispatchRequisitions: [
          {
            id: 'stop-1',
            status: 'RECEIVED',
            otpSentAt: null,
            otpVerifiedAt: null,
            receivedAt: null,
            receivedById: null,
            contract: {
              id: 'contract-bags',
              status: 'APPROVED',
              requestedBags: 40,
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
            requisition: {
              id: 'req-1',
              deliveryDate: '2026-02-01',
              acres: null,
              bags: 15,
              status: 'APPROVED',
              approvedById: null,
              rejectedById: null,
              rejectionRemarks: null,
              approvedAt: null,
              rejectedAt: null,
              createdAt: '2026-01-15T00:00:00.000Z',
              createdBy: null,
            },
            sizeLines: [
              {
                id: 'line-1',
                bagQuantity: 15,
                facility: { id: 'f1', name: 'Cold' },
                size: { id: 's1', name: 'Large' },
                generation: { id: 'g1', name: 'G1' },
              },
            ],
          },
        ],
      }),
    ];

    const lots = buildAwaitingLots(contracts, dispatches);
    const { active, fulfilled } = partitionDeliveryLots(lots);

    expect(lots).toHaveLength(2);
    expect(fulfilled).toHaveLength(1);
    expect(fulfilled[0].requisitionId).toBe('req-1');
    expect(active).toHaveLength(1);
    expect(active[0]).toMatchObject({
      requisitionId: 'req-3',
      remainingQuantity: 5,
      approvedQuantity: 5,
      dispatchedQuantity: 0,
      fulfillmentPercent: 0,
    });
    expect(summarizeAwaitingLots(active)).toEqual({ bags: 5, acres: '0.00', lotCount: 1 });
  });
});
