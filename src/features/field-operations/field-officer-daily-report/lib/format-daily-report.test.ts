import { describe, expect, it } from 'vitest';
import {
  DEFAULT_TIMEZONE,
  formatEntryDetails,
  formatReportDate,
  isRangeInvalid,
  resolveFilters,
  toApiParams,
  toSearch,
} from '@/features/field-operations/field-officer-daily-report/lib/format-daily-report';

describe('formatEntryDetails', () => {
  it('summarises plantation details', () => {
    expect(
      formatEntryDetails({
        activityType: 'PLANTATION',
        details: { endDate: '2026-11-30', acresPlanted: '2.00', bagCount: 60 },
      }),
    ).toBe('2.00 ac planted · 60 bags');
  });

  it('summarises irrigation cycle', () => {
    expect(formatEntryDetails({ activityType: 'IRRIGATION', details: { cycleNumber: 3 } })).toBe(
      'Cycle 3',
    );
  });

  it('summarises strip test type and group', () => {
    expect(
      formatEntryDetails({
        activityType: 'STRIP_TEST',
        details: { type: 'PRE_DEHAULMING', group: 'A' },
      }),
    ).toBe('Pre dehaulming · Group A');
  });

  it('returns null without usable details', () => {
    expect(formatEntryDetails({ activityType: 'ROUGING', details: { foo: 1 } })).toBeNull();
    expect(formatEntryDetails({ activityType: 'PLANTATION', details: null })).toBeNull();
  });
});

describe('formatReportDate', () => {
  it('formats date-only and ISO strings', () => {
    expect(formatReportDate('2026-11-25')).toBe('25 Nov 2026');
    expect(formatReportDate('2026-11-25T11:57:42.426Z')).toBe('25 Nov 2026');
    expect(formatReportDate(null)).toBeNull();
  });
});

describe('resolveFilters', () => {
  const now = new Date(2026, 10, 15);

  it('defaults to the current month', () => {
    expect(resolveFilters({}, now)).toEqual({
      startDate: '2026-11-01',
      endDate: '2026-11-30',
      dateBasis: 'createdAt',
      officerId: undefined,
    });
  });

  it('keeps an explicit range', () => {
    const resolved = resolveFilters({ startDate: '2026-10-01' }, now);
    expect(resolved.startDate).toBe('2026-10-01');
    expect(resolved.endDate).toBeUndefined();
  });

  it('supports all-time', () => {
    const resolved = resolveFilters({ allTime: true }, now);
    expect(resolved.startDate).toBeUndefined();
    expect(resolved.endDate).toBeUndefined();
  });
});

describe('toApiParams', () => {
  it('sends only defined params', () => {
    const filters = resolveFilters({ allTime: true });
    expect(toApiParams(filters)).toEqual({ dateBasis: 'createdAt', timezone: DEFAULT_TIMEZONE });
  });

  it('omits timezone for activityDate', () => {
    const filters = resolveFilters({
      startDate: '2026-11-01',
      endDate: '2026-11-30',
      dateBasis: 'activityDate',
      officerId: 'usr_1',
    });
    expect(toApiParams(filters)).toEqual({
      startDate: '2026-11-01',
      endDate: '2026-11-30',
      dateBasis: 'activityDate',
      officerId: 'usr_1',
    });
  });
});

describe('isRangeInvalid', () => {
  it('detects an end date before the start date', () => {
    expect(isRangeInvalid({ startDate: '2026-11-10', endDate: '2026-11-01' })).toBe(true);
    expect(isRangeInvalid({ startDate: '2026-11-01', endDate: '2026-11-10' })).toBe(false);
    expect(isRangeInvalid({ startDate: undefined, endDate: '2026-11-10' })).toBe(false);
  });
});

describe('toSearch', () => {
  it('omits defaults and flags all-time when no dates are set', () => {
    expect(toSearch(resolveFilters({ allTime: true }))).toEqual({ allTime: true });
  });

  it('round-trips a custom filter set', () => {
    const search = {
      startDate: '2026-11-01',
      endDate: '2026-11-30',
      dateBasis: 'activityDate' as const,
      officerId: 'usr_1',
    };
    expect(toSearch(resolveFilters(search))).toEqual(search);
  });
});
