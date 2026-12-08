import { describe, expect, it } from 'vitest';
import { createPlantationFormSchema } from '@/features/field-view/lib/plantation-form-schema';

const valid = {
  varietyId: 'variety-1',
  seedSizeId: 'size-1',
  bagsUsed: '10',
  acresPlanted: '1.5',
  startDate: '2026-11-01',
  endDate: '2026-11-05',
  remarks: '',
};

describe('createPlantationFormSchema', () => {
  it('accepts a valid plantation entry', () => {
    const result = createPlantationFormSchema(2).safeParse(valid);
    expect(result.success).toBe(true);
  });

  it('rejects end date before start date', () => {
    const result = createPlantationFormSchema(2).safeParse({
      ...valid,
      endDate: '2026-10-31',
    });
    expect(result.success).toBe(false);
  });

  it('rejects planted acres above field acres', () => {
    const result = createPlantationFormSchema(1).safeParse({
      ...valid,
      acresPlanted: '1.5',
    });
    expect(result.success).toBe(false);
  });

  it('rejects missing variety and zero bags', () => {
    const result = createPlantationFormSchema(2).safeParse({
      ...valid,
      varietyId: '',
      bagsUsed: '0',
    });
    expect(result.success).toBe(false);
  });
});
