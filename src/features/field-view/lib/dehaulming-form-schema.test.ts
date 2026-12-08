import { describe, expect, it } from 'vitest';
import { dehaulmingFormSchema } from '@/features/field-view/lib/dehaulming-form-schema';

const valid = {
  startDate: '2026-12-01',
  endDate: '2026-12-02',
  remarks: 'Done',
};

describe('dehaulmingFormSchema', () => {
  it('accepts a valid dehaulming entry', () => {
    expect(dehaulmingFormSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects missing dates and end before start', () => {
    expect(dehaulmingFormSchema.safeParse({ ...valid, startDate: '' }).success).toBe(false);
    expect(dehaulmingFormSchema.safeParse({ ...valid, endDate: '2026-11-30' }).success).toBe(false);
  });
});
