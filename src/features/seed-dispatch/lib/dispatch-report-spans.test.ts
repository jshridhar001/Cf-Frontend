import { describe, expect, it } from 'vitest';
import { dispatchReportRows } from '@/features/seed-dispatch/lib/dispatch-report-rows';
import { buildDispatchSpanMap } from '@/features/seed-dispatch/lib/dispatch-report-spans';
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
    requisition: null,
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
    createdById: null,
    createdAt: '2026-02-01T00:00:00.000Z',
    updatedAt: '2026-02-01T00:00:00.000Z',
    dispatchRequisitions: [],
    ...overrides,
  };
}

describe('buildDispatchSpanMap', () => {
  it('spans dispatch across all lines and stop across its lines', () => {
    const leaves = dispatchReportRows([
      dispatch({
        id: 'd1',
        dispatchRequisitions: [
          stop({
            id: 's1',
            sizeLines: [line({ id: 'l1' }), line({ id: 'l2' })],
          }),
          stop({
            id: 's2',
            contract: contract({ id: 'contract-2' }),
            sizeLines: [line({ id: 'l3' })],
          }),
        ],
      }),
    ]);

    const map = buildDispatchSpanMap(
      leaves.map((row) => ({ id: row.id, isGrouped: false, original: row })),
    );

    expect(map.get('l1')).toEqual({
      dispatch: { kind: 'start', span: 3 },
      stop: { kind: 'start', span: 2 },
      line: { kind: 'start', span: 1 },
    });
    expect(map.get('l2')).toEqual({
      dispatch: { kind: 'covered' },
      stop: { kind: 'covered' },
      line: { kind: 'start', span: 1 },
    });
    expect(map.get('l3')).toEqual({
      dispatch: { kind: 'covered' },
      stop: { kind: 'start', span: 1 },
      line: { kind: 'start', span: 1 },
    });
  });

  it('breaks runs at grouped rows', () => {
    const [a, b] = dispatchReportRows([
      dispatch({
        id: 'd1',
        dispatchRequisitions: [
          stop({
            id: 's1',
            sizeLines: [line({ id: 'l1' }), line({ id: 'l2' })],
          }),
        ],
      }),
    ]);

    const map = buildDispatchSpanMap([
      { id: a!.id, isGrouped: false, original: a! },
      {
        id: 'group-1',
        isGrouped: true,
        original: a!,
      },
      { id: b!.id, isGrouped: false, original: b! },
    ]);

    expect(map.get('l1')?.dispatch).toEqual({ kind: 'start', span: 1 });
    expect(map.get('l2')?.dispatch).toEqual({ kind: 'start', span: 1 });
    expect(map.has('group-1')).toBe(false);
  });

  it('collapses spans when sibling lines are non-contiguous', () => {
    const leaves = dispatchReportRows([
      dispatch({
        id: 'd1',
        dispatchRequisitions: [
          stop({
            id: 's1',
            sizeLines: [line({ id: 'l1' }), line({ id: 'l2' })],
          }),
          stop({
            id: 's2',
            contract: contract({ id: 'contract-2' }),
            sizeLines: [line({ id: 'l3' })],
          }),
        ],
      }),
    ]);

    const [l1, l2, l3] = leaves;
    const map = buildDispatchSpanMap([
      { id: l1!.id, isGrouped: false, original: l1! },
      { id: l3!.id, isGrouped: false, original: l3! },
      { id: l2!.id, isGrouped: false, original: l2! },
    ]);

    expect(map.get('l1')?.stop).toEqual({ kind: 'start', span: 1 });
    expect(map.get('l2')?.stop).toEqual({ kind: 'start', span: 1 });
    expect(map.get('l1')?.dispatch).toEqual({ kind: 'start', span: 3 });
  });
});
