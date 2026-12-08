import { describe, expect, it } from 'vitest';
import { stripTestGroupFormSchema } from '@/features/field-view/lib/strip-test-form-schema';

function strip(overrides: Record<string, unknown> = {}) {
  return {
    key: 'strip-1',
    type: 'PRE_DEHAULMING',
    startDate: '2026-11-01',
    endDate: '2026-11-02',
    stripLength: '10',
    stripWidth: '1',
    numberOfPlants: '20',
    stemsPerPlant: '',
    remarks: '',
    tuberRecords: [
      {
        key: 'tuber-1',
        tuberSizeId: 'size-1',
        quantity: '5',
        weightKg: '1.5',
      },
    ],
    ...overrides,
  };
}

describe('stripTestGroupFormSchema', () => {
  it('accepts a valid strip test group', () => {
    const result = stripTestGroupFormSchema.safeParse({
      name: 'Round 1',
      stripTests: [strip()],
    });
    expect(result.success).toBe(true);
  });

  it('rejects empty group name and missing strips', () => {
    expect(stripTestGroupFormSchema.safeParse({ name: '  ', stripTests: [strip()] }).success).toBe(
      false,
    );
    expect(stripTestGroupFormSchema.safeParse({ name: 'Round 1', stripTests: [] }).success).toBe(
      false,
    );
  });

  it('rejects duplicate tuber sizes on a strip', () => {
    const result = stripTestGroupFormSchema.safeParse({
      name: 'Round 1',
      stripTests: [
        strip({
          tuberRecords: [
            { key: 'a', tuberSizeId: 'size-1', quantity: '1', weightKg: '1' },
            { key: 'b', tuberSizeId: 'size-1', quantity: '2', weightKg: '2' },
          ],
        }),
      ],
    });
    expect(result.success).toBe(false);
  });
});
