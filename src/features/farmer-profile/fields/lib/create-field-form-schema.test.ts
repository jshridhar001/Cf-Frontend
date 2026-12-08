import { describe, expect, it } from 'vitest';
import {
  createFieldFormSchema,
  editFieldFormSchema,
} from '@/features/farmer-profile/fields/lib/create-field-form-schema';

describe('createFieldFormSchema', () => {
  it('accepts a valid field without geo location', () => {
    const result = createFieldFormSchema.safeParse({
      name: 'North plot',
      acres: '2.5',
      geoLocation: '',
    });
    expect(result.success).toBe(true);
  });

  it('rejects missing name and invalid acres', () => {
    const result = createFieldFormSchema.safeParse({
      name: '   ',
      acres: '0',
      geoLocation: '',
    });
    expect(result.success).toBe(false);
  });

  it('rejects acres with more than 2 decimal places', () => {
    const result = createFieldFormSchema.safeParse({
      name: 'South plot',
      acres: '1.234',
      geoLocation: '',
    });
    expect(result.success).toBe(false);
  });
});

describe('editFieldFormSchema', () => {
  it('accepts a valid edit payload', () => {
    const result = editFieldFormSchema.safeParse({
      name: 'Updated plot',
      acres: '1.25',
      geoLocation: '',
    });
    expect(result.success).toBe(true);
  });

  it('rejects empty name', () => {
    const result = editFieldFormSchema.safeParse({
      name: '',
      acres: '1',
      geoLocation: '',
    });
    expect(result.success).toBe(false);
  });
});
