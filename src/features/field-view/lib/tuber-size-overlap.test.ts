import { describe, expect, it } from 'vitest';
import { findOverlappingTuberSizes } from '@/features/field-view/lib/tuber-size-overlap';

describe('findOverlappingTuberSizes', () => {
  it('rejects Below 50 with the ranges it covers', () => {
    expect(findOverlappingTuberSizes(['Below 50', 'Below 40'])).toEqual(['Below 50', 'Below 40']);
    expect(findOverlappingTuberSizes(['Above 50', '40-50', 'Below 50'])).toEqual([
      '40-50',
      'Below 50',
    ]);
  });

  it('allows either complete set of sizes', () => {
    expect(findOverlappingTuberSizes(['Below 50', 'Above 50'])).toEqual(null);
    expect(findOverlappingTuberSizes(['Below 40', '40-50', 'Above 50'])).toEqual(null);
  });

  it('reads spacing, case and units, and ignores names without a range', () => {
    expect(findOverlappingTuberSizes([' below 50 mm', '40 – 50mm'])).toEqual([
      ' below 50 mm',
      '40 – 50mm',
    ]);
    expect(findOverlappingTuberSizes(['Below 50', 'Seed'])).toEqual(null);
  });
});
