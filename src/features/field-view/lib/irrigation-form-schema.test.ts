import { describe, expect, it } from 'vitest';
import { irrigationFormSchema } from '@/features/field-view/lib/irrigation-form-schema';

const valid = {
  cycleNumber: '1',
  startDate: '2026-11-01',
  endDate: '2026-11-02',
  remarks: '',
};

describe('irrigationFormSchema', () => {
  it('accepts a valid irrigation entry', () => {
    expect(irrigationFormSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects end date before start date', () => {
    expect(
      irrigationFormSchema.safeParse({ ...valid, endDate: '2026-10-31' }).success,
    ).toBe(false);
  });

  it('rejects invalid cycle number', () => {
    expect(irrigationFormSchema.safeParse({ ...valid, cycleNumber: '0' }).success).toBe(false);
  });
});
