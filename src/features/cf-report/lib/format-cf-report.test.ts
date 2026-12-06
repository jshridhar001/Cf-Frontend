import { describe, expect, it } from 'vitest';
import {
  formatEnumLabel,
  formatReportDate,
  formatTotal,
  sumSummaries,
} from '@/features/cf-report/lib/format-cf-report';
import type { CfFarmerEntry, CfSummary } from '@/features/cf-report/types';

function farmerWith(summary: Partial<CfSummary>): CfFarmerEntry {
  return {
    summary: {
      contracts: 0,
      contractedBags: null,
      contractedAcres: null,
      requisitionedBags: 0,
      requisitionedAcres: '0',
      rejectedRequisitions: 0,
      dispatchedBags: 0,
      dispatchedAcres: null,
      remainingBags: null,
      remainingAcres: null,
      remainingToRequestBags: null,
      remainingToRequestAcres: null,
      totalFields: 0,
      totalAcres: '0',
      totalAcresPlanted: '0',
      ...summary,
    },
  } as CfFarmerEntry;
}

describe('format-cf-report', () => {
  it('formats dates from ISO timestamps and plain dates', () => {
    expect(formatReportDate('2026-02-01T00:00:00.000Z')).toBe('1 Feb 2026');
    expect(formatReportDate('2026-03-10')).toBe('10 Mar 2026');
    expect(formatReportDate(null)).toBeNull();
  });

  it('title-cases enum values', () => {
    expect(formatEnumLabel('IN_TRANSIT')).toBe('In transit');
    expect(formatEnumLabel(null)).toBeNull();
  });

  it('sums summaries, treating missing figures as zero', () => {
    const totals = sumSummaries([
      farmerWith({ contractedBags: 80, contractedAcres: '10', totalAcres: '2.5' }),
      farmerWith({ contractedBags: null, contractedAcres: null, totalAcres: '1.25' }),
      farmerWith({ contractedBags: 20, contractedAcres: '2.5', rejectedRequisitions: 2 }),
    ]);

    expect(totals.contractedBags).toBe(100);
    expect(totals.contractedAcres).toBe(12.5);
    expect(totals.totalAcres).toBe(3.75);
    expect(totals.rejectedRequisitions).toBe(2);
  });

  it('rounds fractional totals to two places', () => {
    expect(formatTotal(12.5)).toBe('12.5');
    expect(formatTotal(0.1 + 0.2)).toBe('0.3');
    expect(formatTotal(1200)).toBe('1,200');
  });
});
