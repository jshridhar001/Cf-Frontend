import { describe, expect, it } from 'vitest';
import { rougingFormSchema } from '@/features/field-view/lib/rouging-form-schema';

const valid = {
  startDate: '2026-11-01',
  endDate: '2026-11-03',
  virusInfectedPlantsRemoved: '1.5',
  offVarietyTypeRemoval: '',
  remarks: '',
};

describe('rougingFormSchema', () => {
  it('accepts a valid rouging entry', () => {
    expect(rougingFormSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects end date before start date', () => {
    expect(rougingFormSchema.safeParse({ ...valid, endDate: '2026-10-31' }).success).toBe(false);
  });

  it('rejects plant counts with too many decimals', () => {
    expect(
      rougingFormSchema.safeParse({
        ...valid,
        virusInfectedPlantsRemoved: '1.2345',
      }).success,
    ).toBe(false);
  });
});
