import { describe, expect, it } from 'vitest';
import { dispatchReportRows } from '@/features/seed-dispatch/lib/dispatch-report-rows';
import {
  sumContractBagsFromRows,
  sumDispatchedQuantity,
  sumRequestedBagsFromRows,
} from '@/features/seed-dispatch/lib/report-aggregates';
import type {
  SeedDispatch,
  SeedDispatchContract,
  SeedDispatchSizeLine,
  SeedDispatchStop,
} from '@/features/seed-dispatch/types';

function named(id: string, name: string) {
  return { id, name };
}

function contract(overrides: Partial<SeedDispatchContract> & { id: string }): SeedDispatchContract {
  return {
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
      station: named('station-a', 'Alpha'),
      family: null,
    },
    variety: named('variety-a', 'Jyoti'),
    expectedSize: null,
    ...overrides,
  };
}

function line(overrides: Partial<SeedDispatchSizeLine> & { id: string }): SeedDispatchSizeLine {
  return {
    bagQuantity: 10,
    facility: named('facility-1', 'Cold A'),
    size: named('size-1', '28-45'),
    generation: named('gen-1', 'FS'),
    ...overrides,
  };
}

function stop(overrides: Partial<SeedDispatchStop> & { id: string }): SeedDispatchStop {
  return {
    status: 'PENDING',
    otpSentAt: null,
    otpVerifiedAt: null,
    receivedAt: null,
    receivedById: null,
    contract: contract({ id: 'contract-1' }),
    requisition: {
      id: 'req-1',
      deliveryDate: '2026-02-01',
      acres: null,
      bags: 12,
      status: 'APPROVED',
      approvedById: null,
      rejectedById: null,
      rejectionRemarks: null,
      approvedAt: null,
      rejectedAt: null,
      createdAt: '2026-01-15T00:00:00.000Z',
      createdBy: null,
    },
    sizeLines: [],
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

describe('report-aggregates', () => {
  it('sums line bags and de-dupes stop-level contract/requested bags', () => {
    const rows = dispatchReportRows([
      dispatch({
        id: 'd1',
        dispatchRequisitions: [
          stop({
            id: 's1',
            contract: contract({ id: 'c1', requestedBags: 40 }),
            sizeLines: [line({ id: 'l1', bagQuantity: 5 }), line({ id: 'l2', bagQuantity: 7 })],
          }),
          stop({
            id: 's2',
            contract: contract({ id: 'c2', requestedBags: 20 }),
            requisition: {
              id: 'req-2',
              deliveryDate: '2026-02-01',
              acres: null,
              bags: 8,
              status: 'APPROVED',
              approvedById: null,
              rejectedById: null,
              rejectionRemarks: null,
              approvedAt: null,
              rejectedAt: null,
              createdAt: '2026-01-15T00:00:00.000Z',
              createdBy: null,
            },
            sizeLines: [line({ id: 'l3', bagQuantity: 3 })],
          }),
        ],
      }),
    ]);

    expect(sumDispatchedQuantity(rows)).toBe(15);
    expect(sumContractBagsFromRows(rows)).toBe(60);
    expect(sumRequestedBagsFromRows(rows)).toBe(20);
  });
});
