import type { StripTestType } from '@/features/field-view/types/strip-test';

export type SizeRange = { min: number; max: number };

export type ChartSizeBucket = {
  key: string;
  name: string;
};

const NUMBER = '(\\d+(?:\\.\\d+)?)';
const UNIT = '\\s*(?:mm)?';
const BELOW = new RegExp(`^(?:below|under|<)\\s*${NUMBER}${UNIT}$`, 'i');
const ABOVE = new RegExp(`^(?:above|over|>)\\s*${NUMBER}${UNIT}$`, 'i');
const BETWEEN = new RegExp(`^${NUMBER}${UNIT}\\s*(?:-|–|to)\\s*${NUMBER}${UNIT}$`, 'i');
const PRE_CHART_CUTOFF_MM = 50;

/** Reads names like "Below 50", "40-50" and "Above 50". Other names have no known range. */
export function parseSizeRange(name: string): SizeRange | null {
  const text = name.trim();
  const below = BELOW.exec(text);
  if (below) return { min: 0, max: Number(below[1]) };
  const above = ABOVE.exec(text);
  if (above) return { min: Number(above[1]), max: Number.POSITIVE_INFINITY };
  const between = BETWEEN.exec(text);
  if (between) return { min: Number(between[1]), max: Number(between[2]) };
  return null;
}

/** Ranges that only share an endpoint, such as "40-50" and "Above 50", do not overlap. */
export function tuberSizesOverlap(left: string, right: string) {
  const a = parseSizeRange(left);
  const b = parseSizeRange(right);
  return a !== null && b !== null && a.min < b.max && b.min < a.max;
}

/** The first two sizes on a strip that would count the same tubers twice. */
export function findOverlappingTuberSizes(names: string[]): [string, string] | null {
  for (const [index, left] of names.entries()) {
    const right = names.slice(index + 1).find((name) => tuberSizesOverlap(left, name));
    if (right !== undefined) return [left, right];
  }
  return null;
}

/**
 * Chart grouping for a recorded tuber size.
 * Pre-dehaulming collapses every range at or below 50 mm into Below 50.
 * Post-dehaulming and unknown names stay as entered.
 */
export function chartSizeBucket(
  type: StripTestType,
  tuberSizeId: string,
  name: string,
): ChartSizeBucket {
  const displayName = name.trim() || 'Tuber';
  if (type !== 'PRE_DEHAULMING') {
    return { key: tuberSizeId, name: displayName };
  }

  const range = parseSizeRange(displayName);
  if (!range) return { key: tuberSizeId, name: displayName };
  if (range.max <= PRE_CHART_CUTOFF_MM) {
    return { key: 'below-50', name: 'Below 50' };
  }
  if (range.min >= PRE_CHART_CUTOFF_MM) {
    return { key: 'above-50', name: 'Above 50' };
  }
  return { key: tuberSizeId, name: displayName };
}
