import { describe, expect, it } from 'vitest';
import {
  applyReportDateRange,
  isDateInRange,
  isReportDateRangeActive,
  isReportDateRangeDefault,
  isReportDateRangeInvalid,
  toCalendarDateKey,
} from '@/lib/report-date-range';

describe('report-date-range', () => {
  it('parses calendar keys from ISO and date-only values', () => {
    expect(toCalendarDateKey('2026-03-15')).toBe('2026-03-15');
    expect(toCalendarDateKey('2026-03-15T10:30:00.000Z')).toBe('2026-03-15');
    expect(toCalendarDateKey(null)).toBeNull();
  });

  it('checks inclusive ranges', () => {
    expect(isDateInRange('2026-03-15', { startDate: '2026-03-15', endDate: '2026-03-15' })).toBe(
      true,
    );
    expect(isDateInRange('2026-03-14', { startDate: '2026-03-15' })).toBe(false);
    expect(isDateInRange('2026-03-16', { endDate: '2026-03-15' })).toBe(false);
    expect(isDateInRange(null, { startDate: '2026-03-15' })).toBe(false);
    expect(isDateInRange('2026-03-15', {})).toBe(true);
  });

  it('applies the selected date basis', () => {
    const rows = [
      { id: '1', createdAt: '2026-01-10T00:00:00.000Z', activity: '2026-02-01' },
      { id: '2', createdAt: '2026-02-10T00:00:00.000Z', activity: '2026-01-01' },
    ];

    expect(
      applyReportDateRange(
        rows,
        { dateBasis: 'createdAt', startDate: '2026-02-01' },
        {
          createdAt: (row) => row.createdAt,
          activityDate: (row) => row.activity,
        },
      ).map((row) => row.id),
    ).toEqual(['2']);

    expect(
      applyReportDateRange(
        rows,
        { dateBasis: 'activityDate', endDate: '2026-01-15' },
        {
          createdAt: (row) => row.createdAt,
          activityDate: (row) => row.activity,
        },
      ).map((row) => row.id),
    ).toEqual(['2']);
  });

  it('detects active / default / invalid ranges', () => {
    expect(isReportDateRangeActive({ dateBasis: 'createdAt' })).toBe(false);
    expect(isReportDateRangeActive({ dateBasis: 'createdAt', startDate: '2026-01-01' })).toBe(true);
    expect(isReportDateRangeDefault({ dateBasis: 'createdAt' })).toBe(true);
    expect(
      isReportDateRangeInvalid({ startDate: '2026-02-01', endDate: '2026-01-01' }),
    ).toBe(true);
  });
});
