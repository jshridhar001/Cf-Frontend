import { describe, expect, it } from 'vitest';
import { fieldVisitFormSchema } from '@/features/field-view/lib/field-visit-form-schema';

const valid = {
  startDate: '2026-11-01',
  endDate: '2026-11-01',
  observations: 'Crop looks healthy',
};

describe('fieldVisitFormSchema', () => {
  it('accepts a valid field visit entry', () => {
    expect(fieldVisitFormSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects empty observations', () => {
    expect(fieldVisitFormSchema.safeParse({ ...valid, observations: '   ' }).success).toBe(false);
  });

  it('rejects end date before start date', () => {
    expect(fieldVisitFormSchema.safeParse({ ...valid, endDate: '2026-10-31' }).success).toBe(false);
  });
});
