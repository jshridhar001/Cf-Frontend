import { describe, expect, it } from 'vitest';
import type { SeedContract, SeedContractRequisition } from '@/features/seed-contract/types';
import { computeDispatchOverviewSummary } from '@/features/seed-dispatch/lib/dispatch-summary';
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

describe('computeDispatchOverviewSummary', () => {
  it('sums contracted, requested, dispatched, and awaiting quantities', () => {
    const contracts = [
      contract({
        id: 'contract-bags',
        requestedBags: 40,
        requisitions: [
          requisition({ id: 'req-1', bags: 15, status: 'APPROVED' }),
          requisition({ id: 'req-2', bags: 10, status: 'PENDING' }),
          requisition({ id: 'req-rejected', bags: 5, status: 'REJECTED' }),
        ],
      }),
      contract({
        id: 'contract-acres',
        requestedAcres: '5.00',
        variety: { id: 'variety-b', name: 'Pukhraj' },
        requisitions: [requisition({ id: 'req-3', acres: '2.00', status: 'APPROVED' })],
      }),
    ];

    const dispatches = [
      dispatch({
        id: 'dispatch-1',
        status: 'DELIVERED',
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
                bagQuantity: 10,
                facility: { id: 'f1', name: 'Cold' },
                size: { id: 's1', name: 'Large' },
                generation: { id: 'g1', name: 'G1' },
              },
            ],
          },
        ],
      }),
    ];

    const summary = computeDispatchOverviewSummary(contracts, dispatches, [
      { varietyId: 'variety-a', name: 'Large', seedBagsPerAcre: 10 },
      { varietyId: 'variety-b', name: 'Large', seedBagsPerAcre: 10 },
    ]);

    expect(summary.contracted).toEqual({ bags: 40, acres: '5.00' });
    expect(summary.requested).toEqual({ bags: 25, acres: '2.00' });
    expect(summary.dispatched).toEqual({ bags: 10, acres: '1.00' });
    expect(summary.awaiting).toEqual({ bags: 5, acres: '2.00', lotCount: 2 });
  });

  it('excludes in-transit dispatches unless includeInTransit is true', () => {
    const contracts = [
      contract({
        id: 'contract-1',
        requestedBags: 20,
        requisitions: [requisition({ id: 'req-1', bags: 20, status: 'APPROVED' })],
      }),
    ];

    const dispatches = [
      dispatch({
        id: 'dispatch-transit',
        status: 'IN_TRANSIT',
        dispatchRequisitions: [
          {
            id: 'stop-1',
            status: 'PENDING',
            otpSentAt: null,
            otpVerifiedAt: null,
            receivedAt: null,
            receivedById: null,
            contract: {
              id: 'contract-1',
              status: 'APPROVED',
              requestedBags: 20,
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
              bags: 20,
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
                bagQuantity: 8,
                facility: { id: 'f1', name: 'Cold' },
                size: { id: 's1', name: 'Large' },
                generation: { id: 'g1', name: 'G1' },
              },
            ],
          },
        ],
      }),
    ];

    const withoutTransit = computeDispatchOverviewSummary(contracts, dispatches);
    expect(withoutTransit.dispatched.bags).toBe(0);
    // Awaiting usage still counts non-NULL in-transit for remaining capacity.
    expect(withoutTransit.awaiting.bags).toBe(12);

    const withTransit = computeDispatchOverviewSummary(contracts, dispatches, [], true);
    expect(withTransit.dispatched.bags).toBe(8);
  });
});
