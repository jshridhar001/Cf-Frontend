import { describe, expect, it } from 'vitest';
import {
  formatContractedQuantity,
  formatDispatchedBags,
  formatDispatchQuantity,
  formatDispatchStatus,
  formatDispatchStopStatus,
  formatSizeLine,
} from '@/features/seed-dispatch/lib/format-seed-dispatch';
import type { SeedDispatchSizeLine } from '@/features/seed-dispatch/types';

describe('formatDispatchStatus', () => {
  it('labels each dispatch status', () => {
    expect(formatDispatchStatus('IN_TRANSIT')).toBe('In transit');
    expect(formatDispatchStatus('DELIVERED')).toBe('Delivered');
    expect(formatDispatchStatus('NULL')).toBe('Null');
  });
});

describe('format dispatch quantities', () => {
  it('prefers bags, then acres, and is empty without a requisition', () => {
    expect(formatDispatchQuantity({ bags: 20, acres: null })).toBe('20 bags');
    expect(formatDispatchQuantity({ bags: null, acres: '2.50' })).toBe('2.50 acres');
    expect(formatDispatchQuantity(null)).toBeNull();
    expect(formatContractedQuantity({ requestedBags: null, requestedAcres: '1.00' })).toBe(
      '1.00 acres',
    );
    expect(formatDispatchStopStatus('RECEIVED')).toBe('Received');
  });

  it('describes a size line with quantity, generation, and facility', () => {
    const line: SeedDispatchSizeLine = {
      id: 'line-1',
      bagQuantity: 20,
      facility: { id: 'facility-1', name: 'Cold Store 1' },
      size: { id: 'size-1', name: 'Small' },
      generation: { id: 'generation-1', name: 'G3' },
    };

    expect(formatSizeLine(line)).toBe('20 Small · G3 · Cold Store 1');
    expect(formatDispatchedBags([line, { bagQuantity: 5 }])).toBe('25 bags');
    expect(formatDispatchedBags([])).toBeNull();
  });
});
