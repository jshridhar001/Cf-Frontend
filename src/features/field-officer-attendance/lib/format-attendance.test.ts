import { describe, expect, it } from 'vitest';
import {
  combineDateAndTimeToIso,
  formatAttendanceDate,
  toDateInputValue,
  toTimeInputValue,
} from '@/features/field-officer-attendance/lib/format-attendance';

describe('formatAttendanceDate', () => {
  it('formats a valid YYYY-MM-DD date', () => {
    expect(formatAttendanceDate('2026-11-05')).toMatch(/2026/);
  });

  it('returns the original value when invalid', () => {
    expect(formatAttendanceDate('not-a-date')).toBe('not-a-date');
  });
});

describe('toDateInputValue and toTimeInputValue', () => {
  it('formats local date and time inputs', () => {
    const date = new Date(2026, 10, 5, 9, 30);
    expect(toDateInputValue(date)).toBe('2026-11-05');
    expect(toTimeInputValue(date)).toBe('09:30');
  });
});

describe('combineDateAndTimeToIso', () => {
  it('combines local date and time into an ISO timestamp', () => {
    const iso = combineDateAndTimeToIso('2026-11-05', '09:30');
    expect(iso).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(new Date(iso).getFullYear()).toBe(2026);
  });

  it('throws on invalid date or time', () => {
    expect(() => combineDateAndTimeToIso('2026-11-05', '9:30')).toThrow('Invalid date and time');
    expect(() => combineDateAndTimeToIso('11-05-2026', '09:30')).toThrow('Invalid date and time');
  });
});
