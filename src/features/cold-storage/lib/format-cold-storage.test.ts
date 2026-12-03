import { describe, expect, it } from 'vitest';
import {
  formatGatePassDate,
  formatGatePassStatus,
  totalGatePassQuantity,
} from '@/features/cold-storage/lib/format-cold-storage';

describe('formatGatePassDate', () => {
  it('formats an ISO timestamp and handles empty values', () => {
    expect(formatGatePassDate('2026-11-25T06:30:00.000Z')).toBe('25 Nov 2026');
    expect(formatGatePassDate(null)).toBeNull();
  });
});

describe('formatGatePassStatus', () => {
  it('labels active and null statuses', () => {
    expect(formatGatePassStatus('ACTIVE')).toBe('Active');
    expect(formatGatePassStatus(null)).toBe('Null');
  });
});

describe('totalGatePassQuantity', () => {
  it('sums quantities', () => {
    expect(totalGatePassQuantity([{ quantity: 120 }, { quantity: 30 }])).toBe(150);
    expect(totalGatePassQuantity([])).toBe(0);
  });
});
