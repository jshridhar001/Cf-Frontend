import { describe, expect, it } from 'vitest';
import { SQUARE_METERS_PER_ACRE } from '@/features/farmer-profile/fields/lib/geo-metrics';
import {
  BAG_KG,
  stripAreaSquareMeters,
  summarizeStripTests,
} from '@/features/field-view/lib/strip-test-summary';
import type { StripTestTuberRecord, StripTestType } from '@/features/field-view/types/strip-test';

function record(
  tuberSizeId: string,
  name: string,
  quantity: number,
  weightKg: string,
): StripTestTuberRecord {
  return {
    id: tuberSizeId,
    stripTestId: 'strip',
    tuberSizeId,
    quantity,
    weightKg,
    tuberSize: { id: tuberSizeId, name },
  };
}

function strip(
  type: StripTestType,
  stripLength: string,
  stripWidth: string,
  tuberRecords: StripTestTuberRecord[],
) {
  return { type, stripLength, stripWidth, tuberRecords };
}

describe('summarizeStripTests', () => {
  it('pools strip area and merges the same tuber size', () => {
    const summary = summarizeStripTests(
      [
        strip('PRE_DEHAULMING', '10', '2', [
          record('seed', 'Seed', 40, '60'),
          record('chat', 'Chat', 20, '40'),
        ]),
        strip('PRE_DEHAULMING', '5', '2', [record('seed', 'Seed', 10, '15')]),
      ],
      '2',
    );

    expect(summary.areaM2).toBe(30);
    expect(summary.sizeSegmentCount).toBe(2);
    expect(summary.totalTubers).toBe(70);
    expect(summary.totalWeightKg).toBe(115);
    expect(summary.sizes[0]).toMatchObject({
      tuberSizeId: 'seed',
      quantity: 50,
      weightKg: 75,
      sharePct: (75 / 115) * 100,
    });
    expect(summary.sizes[1]?.sharePct).toBeCloseTo((40 / 115) * 100);

    const kgPerM2 = 115 / 30;
    expect(summary.kgPerM2).toBeCloseTo(kgPerM2);
    expect(summary.kgPerAcre).toBeCloseTo(kgPerM2 * SQUARE_METERS_PER_ACRE);
    expect(summary.bagsPerAcre).toBeCloseTo((kgPerM2 * SQUARE_METERS_PER_ACRE) / BAG_KG);
    expect(summary.expectedKg).toBeCloseTo(kgPerM2 * SQUARE_METERS_PER_ACRE * 2);
    expect(summary.expectedBags).toBeCloseTo(((kgPerM2 * SQUARE_METERS_PER_ACRE) / BAG_KG) * 2);
  });

  it('leaves yield blank when area, weight, or field acres is missing', () => {
    const weighed = summarizeStripTests(
      [strip('PRE_DEHAULMING', '0', '2', [record('seed', 'Seed', 4, '10')])],
      '1.5',
    );
    expect(stripAreaSquareMeters('0', '2')).toBe(0);
    expect(weighed.bagsPerAcre).toBeNull();
    expect(weighed.expectedBags).toBeNull();

    const unweighed = summarizeStripTests(
      [strip('PRE_DEHAULMING', '4', '1', [record('seed', 'Seed', 4, '0')])],
      '1.5',
    );
    expect(unweighed.areaM2).toBe(4);
    expect(unweighed.bagsPerAcre).toBeNull();

    const noField = summarizeStripTests(
      [strip('PRE_DEHAULMING', '4', '1', [record('seed', 'Seed', 4, '10')])],
      '0',
    );
    expect(noField.bagsPerAcre).not.toBeNull();
    expect(noField.expectedBags).toBeNull();
    expect(noField.expectedKg).toBeNull();
  });

  it('rolls pre-dehaulming Below 40 and 40-50 into Below 50 without changing yield', () => {
    const records = [
      record('b40', 'Below 40', 10, '2'),
      record('mid', '40-50', 20, '3'),
      record('a50', 'Above 50', 30, '5'),
    ];
    const summary = summarizeStripTests([strip('PRE_DEHAULMING', '4', '1', records)], '2');

    expect(summary.sizeSegmentCount).toBe(2);
    expect(summary.sizes).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: 'Below 50',
          quantity: 30,
          weightKg: 5,
          sharePct: 50,
        }),
        expect.objectContaining({
          name: 'Above 50',
          quantity: 30,
          weightKg: 5,
          sharePct: 50,
        }),
      ]),
    );
    expect(summary.totalTubers).toBe(60);
    expect(summary.totalWeightKg).toBe(10);

    const kgPerM2 = 10 / 4;
    expect(summary.bagsPerAcre).toBeCloseTo((kgPerM2 * SQUARE_METERS_PER_ACRE) / BAG_KG);
    expect(summary.expectedKg).toBeCloseTo(kgPerM2 * SQUARE_METERS_PER_ACRE * 2);
    expect(summary.expectedBags).toBeCloseTo(((kgPerM2 * SQUARE_METERS_PER_ACRE) / BAG_KG) * 2);
  });

  it('keeps a pre-dehaulming Below 50 and Above 50 split as two sizes', () => {
    const summary = summarizeStripTests(
      [
        strip('PRE_DEHAULMING', '4', '1', [
          record('b50', 'Below 50', 12, '4'),
          record('a50', 'Above 50', 8, '6'),
        ]),
      ],
      '2',
    );

    expect(summary.sizeSegmentCount).toBe(2);
    expect(summary.sizes.map((size) => size.name).sort()).toEqual(['Above 50', 'Below 50']);
    expect(summary.sizes.find((size) => size.name === 'Below 50')).toMatchObject({
      quantity: 12,
      weightKg: 4,
    });
  });

  it('keeps post-dehaulming sizes as entered', () => {
    const threeWay = summarizeStripTests(
      [
        strip('POST_DEHAULMING', '4', '1', [
          record('b40', 'Below 40', 10, '2'),
          record('mid', '40-50', 20, '3'),
          record('a50', 'Above 50', 30, '5'),
        ]),
      ],
      '2',
    );
    expect(threeWay.sizeSegmentCount).toBe(3);
    expect(threeWay.sizes.map((size) => size.name)).toEqual(['Below 40', '40-50', 'Above 50']);

    const below50 = summarizeStripTests(
      [
        strip('POST_DEHAULMING', '4', '1', [
          record('b50', 'Below 50', 12, '4'),
          record('a50', 'Above 50', 8, '6'),
        ]),
      ],
      '2',
    );
    expect(below50.sizeSegmentCount).toBe(2);
    expect(below50.sizes.map((size) => size.name)).toEqual(['Below 50', 'Above 50']);
  });

  it('rolls mixed groups per strip, then merges matching chart buckets', () => {
    const summary = summarizeStripTests(
      [
        strip('PRE_DEHAULMING', '2', '1', [record('b40', 'Below 40', 5, '1')]),
        strip('POST_DEHAULMING', '2', '1', [record('b40', 'Below 40', 7, '2')]),
      ],
      '1',
    );

    expect(summary.sizeSegmentCount).toBe(2);
    expect(summary.sizes).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'Below 50', quantity: 5, weightKg: 1 }),
        expect.objectContaining({ name: 'Below 40', quantity: 7, weightKg: 2 }),
      ]),
    );
    expect(summary.totalWeightKg).toBe(3);
  });
});
