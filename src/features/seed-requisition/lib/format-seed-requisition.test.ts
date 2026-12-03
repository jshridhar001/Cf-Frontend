import { describe, expect, it } from 'vitest';
import {
  formatContractQuantity,
  formatRequisitionDecision,
  formatRequisitionQuantity,
} from '@/features/seed-requisition/lib/format-seed-requisition';

describe('formatRequisitionQuantity / formatContractQuantity', () => {
  it('prefers bags, falls back to acres, and returns null when neither is set', () => {
    expect(formatRequisitionQuantity({ bags: 20, acres: null })).toBe('20 bags');
    expect(formatRequisitionQuantity({ bags: null, acres: '2.50' })).toBe('2.50 acres');
    expect(formatRequisitionQuantity({ bags: null, acres: null })).toBeNull();
    expect(formatContractQuantity({ requestedBags: 40, requestedAcres: null })).toBe('40 bags');
    expect(formatContractQuantity({ requestedBags: null, requestedAcres: '5.00' })).toBe(
      '5.00 acres',
    );
  });
});

describe('formatRequisitionDecision', () => {
  it('describes the recorded decision and is empty while pending', () => {
    expect(
      formatRequisitionDecision({
        status: 'APPROVED',
        approvedAt: '2026-11-25T10:00:00.000Z',
        rejectedAt: null,
      }),
    ).toBe('Approved 25 Nov 2026');
    expect(
      formatRequisitionDecision({
        status: 'REJECTED',
        approvedAt: null,
        rejectedAt: '2026-11-26T10:00:00.000Z',
      }),
    ).toBe('Rejected 26 Nov 2026');
    expect(
      formatRequisitionDecision({ status: 'PENDING', approvedAt: null, rejectedAt: null }),
    ).toBeNull();
  });
});
