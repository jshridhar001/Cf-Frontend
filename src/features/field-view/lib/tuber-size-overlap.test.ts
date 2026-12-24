import { describe, expect, it } from 'vitest';
import {
  chartSizeBucket,
  findOverlappingTuberSizes,
  parseSizeRange,
} from '@/features/field-view/lib/tuber-size-overlap';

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

describe('parseSizeRange', () => {
  it('reads below, above and between names with optional units', () => {
    expect(parseSizeRange('Below 50')).toEqual({ min: 0, max: 50 });
    expect(parseSizeRange('40 – 50mm')).toEqual({ min: 40, max: 50 });
    expect(parseSizeRange('Above 50')).toEqual({ min: 50, max: Number.POSITIVE_INFINITY });
    expect(parseSizeRange('Seed')).toBeNull();
  });
});

describe('chartSizeBucket', () => {
  it('rolls pre-dehaulming sizes at or below 50 mm into Below 50', () => {
    expect(chartSizeBucket('PRE_DEHAULMING', 'b40', 'Below 40')).toEqual({
      key: 'below-50',
      name: 'Below 50',
    });
    expect(chartSizeBucket('PRE_DEHAULMING', 'mid', '40-50')).toEqual({
      key: 'below-50',
      name: 'Below 50',
    });
    expect(chartSizeBucket('PRE_DEHAULMING', 'b50', ' below 50 mm')).toEqual({
      key: 'below-50',
      name: 'Below 50',
    });
    expect(chartSizeBucket('PRE_DEHAULMING', 'a50', 'Above 50')).toEqual({
      key: 'above-50',
      name: 'Above 50',
    });
  });

  it('keeps post-dehaulming sizes and unknown names as entered', () => {
    expect(chartSizeBucket('POST_DEHAULMING', 'b40', 'Below 40')).toEqual({
      key: 'b40',
      name: 'Below 40',
    });
    expect(chartSizeBucket('POST_DEHAULMING', 'b50', 'Below 50')).toEqual({
      key: 'b50',
      name: 'Below 50',
    });
    expect(chartSizeBucket('PRE_DEHAULMING', 'seed', 'Seed')).toEqual({
      key: 'seed',
      name: 'Seed',
    });
  });
});
