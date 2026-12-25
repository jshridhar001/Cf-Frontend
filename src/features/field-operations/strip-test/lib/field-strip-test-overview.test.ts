import { describe, expect, it } from 'vitest';
import { SQUARE_METERS_PER_ACRE } from '@/features/farmer-profile/fields/lib/geo-metrics';
import {
  fieldStripTestOverviewRows,
  nextFieldOverviewSort,
  sortFieldStripTestOverviewRows,
  summarizeFieldStripTests,
  totalFieldStripTestOverview,
  totalFieldStripTestOverviewAcres,
} from '@/features/field-operations/strip-test/lib/field-strip-test-overview';
import type {
  StripTest,
  StripTestGroup,
  StripTestTuberRecord,
} from '@/features/field-operations/strip-test/types';
import { BAG_KG, summarizeStripTests } from '@/features/field-view/lib/strip-test-summary';

function record(
  id: string,
  name: string,
  quantity: number,
  weightKg: string,
): StripTestTuberRecord {
  return {
    id,
    quantity,
    weightKg,
    tuberSize: { id, name },
  };
}

function strip(overrides: Partial<StripTest> & Pick<StripTest, 'id' | 'tuberRecords'>): StripTest {
  return {
    type: 'PRE_DEHAULMING',
    startDate: '2026-12-01',
    endDate: '2026-12-01',
    stripLength: '4',
    stripWidth: '1',
    numberOfPlants: 10,
    stemsPerPlant: 50,
    mediaUrls: null,
    remarks: null,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    createdBy: { id: 'user', name: 'Officer', email: 'officer@example.com' },
    ...overrides,
  };
}

function group(
  overrides: Partial<StripTestGroup> & Pick<StripTestGroup, 'id' | 'stripTests'>,
): StripTestGroup {
  return {
    name: 'Plot 1',
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    createdBy: { id: 'user', name: 'Officer', email: 'officer@example.com' },
    field: {
      id: 'field-1',
      name: 'North field',
      acres: '2',
      farmer: {
        id: 'farmer-1',
        name: 'Lakhvinder Singh',
        station: { id: 'station-1', name: 'Banda' },
        family: null,
      },
      assignedOfficer: { id: 'officer-1', name: 'Officer' },
    },
    ...overrides,
  };
}

function summaryStrips(strips: StripTest[]) {
  return strips.map((item) => ({
    type: item.type,
    stripLength: item.stripLength,
    stripWidth: item.stripWidth,
    tuberRecords: item.tuberRecords.map((entry) => ({
      id: entry.id,
      stripTestId: item.id,
      tuberSizeId: entry.tuberSize.id,
      quantity: entry.quantity,
      weightKg: entry.weightKg,
      tuberSize: entry.tuberSize,
    })),
  }));
}

describe('summarizeFieldStripTests', () => {
  it('matches summarizeStripTests for pooled area, tubers, weight, yield, and expected output', () => {
    const strips = [
      strip({
        id: 's1',
        stripLength: '10',
        stripWidth: '2',
        tuberRecords: [
          record('b50', 'Below 50', 429, '11.940'),
          record('a50', 'Above 50', 23, '1.970'),
        ],
      }),
      strip({
        id: 's2',
        stripLength: '5',
        stripWidth: '2',
        tuberRecords: [record('b40', 'Below 40', 12, '4.000')],
      }),
    ];
    const metrics = summarizeFieldStripTests(strips, '2');
    const summary = summarizeStripTests(summaryStrips(strips), '2');

    expect(metrics.areaM2).toBe(30);
    expect(metrics.sizeSegmentCount).toBe(2);
    expect(metrics.tubers).toBe(464);
    expect(metrics.weightKg).toBeCloseTo(17.91);
    expect(metrics.below50WeightPct).toBeCloseTo((15.94 / 17.91) * 100);
    expect(metrics.above50WeightPct).toBeCloseTo((1.97 / 17.91) * 100);
    expect(metrics.bagsPerAcre).toBeCloseTo(summary.bagsPerAcre ?? 0);
    expect(metrics.expectedBags).toBeCloseTo(summary.expectedBags ?? 0);
    expect(metrics.expectedKg).toBeCloseTo(summary.expectedKg ?? 0);

    const kgPerM2 = 17.91 / 30;
    expect(metrics.bagsPerAcre).toBeCloseTo((kgPerM2 * SQUARE_METERS_PER_ACRE) / BAG_KG);
    expect(metrics.expectedBags).toBeCloseTo(((kgPerM2 * SQUARE_METERS_PER_ACRE) / BAG_KG) * 2);
  });

  it('rolls Below 40 and 40-50 into Below 50 and keeps Above 50 in the total weight', () => {
    const metrics = summarizeFieldStripTests(
      [
        strip({
          id: 's1',
          tuberRecords: [
            record('b40', 'Below 40', 10, '2'),
            record('mid', '40-50', 20, '3'),
            record('a50', 'Above 50', 30, '5'),
          ],
        }),
      ],
      '2',
    );

    expect(metrics.tubers).toBe(60);
    expect(metrics.weightKg).toBe(10);
    expect(metrics.sizeSegmentCount).toBe(2);
    expect(metrics.below50WeightPct).toBe(50);
    expect(metrics.above50WeightPct).toBe(50);
  });

  it('leaves size-mix percents blank when a tuber size cannot be classified', () => {
    const metrics = summarizeFieldStripTests(
      [
        strip({
          id: 's1',
          tuberRecords: [record('seed', 'Seed', 10, '4'), record('a50', 'Above 50', 2, '1')],
        }),
      ],
      '2',
    );

    expect(metrics.below50WeightPct).toBeNull();
    expect(metrics.above50WeightPct).toBeNull();
  });

  it('matches the pre-dehaulming field totals from the sample report using total weight', () => {
    const strips = [
      strip({
        id: 's1',
        stripLength: '9',
        stripWidth: '0.66',
        tuberRecords: [
          record('b50', 'Below 50', 452, '13.910'),
          record('a50', 'Above 50', 23, '1.970'),
        ],
      }),
      strip({
        id: 's2',
        stripLength: '7.5',
        stripWidth: '0.66',
        tuberRecords: [
          record('b50', 'Below 50', 320, '12.765'),
          record('a50', 'Above 50', 41, '3.225'),
        ],
      }),
      strip({
        id: 's3',
        stripLength: '6',
        stripWidth: '0.66',
        tuberRecords: [
          record('b40', 'Below 40', 329, '9.600'),
          record('a50', 'Above 50', 18, '1.270'),
        ],
      }),
      strip({
        id: 's4',
        stripLength: '7.5',
        stripWidth: '0.66',
        tuberRecords: [
          record('b50', 'Below 50', 343, '10.650'),
          record('a50', 'Above 50', 30, '2.465'),
        ],
      }),
    ];
    const metrics = summarizeFieldStripTests(strips, '2');
    const summary = summarizeStripTests(summaryStrips(strips), '2');

    expect(metrics.areaM2).toBeCloseTo(19.8);
    expect(metrics.tubers).toBe(1556);
    expect(metrics.weightKg).toBeCloseTo(55.855);
    expect(metrics.below50WeightPct).toBeCloseTo((46.925 / 55.855) * 100);
    expect(metrics.above50WeightPct).toBeCloseTo((8.93 / 55.855) * 100);
    expect(metrics.bagsPerAcre).toBeCloseTo(summary.bagsPerAcre ?? 0);
    expect(metrics.expectedBags).toBeCloseTo(summary.expectedBags ?? 0);
    expect(metrics.expectedKg).toBeCloseTo(summary.expectedKg ?? 0);
  });
});

describe('fieldStripTestOverviewRows', () => {
  it('makes one row per field and pools every pre-dehaulming plot on that field', () => {
    const rows = fieldStripTestOverviewRows([
      group({
        id: 'g1',
        name: 'Plot 1',
        stripTests: [
          strip({
            id: 's1',
            tuberRecords: [record('b50', 'Below 50', 10, '2'), record('a50', 'Above 50', 2, '0.5')],
          }),
        ],
      }),
      group({
        id: 'g2',
        name: 'Plot 2',
        stripTests: [
          strip({
            id: 's2',
            tuberRecords: [record('b50', 'Below 50', 8, '3')],
          }),
          strip({
            id: 'post',
            type: 'POST_DEHAULMING',
            tuberRecords: [record('a50', 'Above 50', 50, '20')],
          }),
        ],
      }),
      group({
        id: 'g3',
        field: {
          id: 'field-2',
          name: 'South field',
          acres: '1',
          farmer: {
            id: 'farmer-2',
            name: 'Amarjit Singh',
            station: { id: 'station-1', name: 'Banda' },
            family: null,
          },
          assignedOfficer: { id: 'officer-1', name: 'Officer' },
        },
        stripTests: [
          strip({
            id: 's3',
            tuberRecords: [record('b50', 'Below 50', 6, '1')],
          }),
        ],
      }),
    ]);

    expect(rows.map((row) => row.fieldName)).toEqual(['South field', 'North field']);
    expect(rows[1]).toMatchObject({
      farmerName: 'Lakhvinder Singh',
      stationName: 'Banda',
      fieldName: 'North field',
      acres: 2,
      tubers: 20,
    });
    expect(rows[1]?.weightKg).toBeCloseTo(5.5);
    expect(rows[1]?.below50WeightPct).toBeCloseTo((5 / 5.5) * 100);
    expect(rows[1]?.above50WeightPct).toBeCloseTo((0.5 / 5.5) * 100);
    expect(rows[1]?.expectedBags).not.toBeNull();
    expect(rows[0]?.expectedKg).not.toBeNull();
  });

  it('pools total yield and sums per-field expected output', () => {
    const groups = [
      group({
        id: 'g1',
        stripTests: [
          strip({
            id: 's1',
            stripLength: '10',
            stripWidth: '1',
            tuberRecords: [record('b50', 'Below 50', 20, '8'), record('a50', 'Above 50', 5, '2')],
          }),
        ],
      }),
      group({
        id: 'g2',
        field: {
          id: 'field-2',
          name: 'South field',
          acres: '1',
          farmer: {
            id: 'farmer-2',
            name: 'Amarjit Singh',
            station: { id: 'station-1', name: 'Banda' },
            family: null,
          },
          assignedOfficer: { id: 'officer-1', name: 'Officer' },
        },
        stripTests: [
          strip({
            id: 's2',
            stripLength: '10',
            stripWidth: '1',
            tuberRecords: [record('b50', 'Below 50', 10, '3'), record('a50', 'Above 50', 15, '2')],
          }),
        ],
      }),
    ];

    const rows = fieldStripTestOverviewRows(groups);
    const total = totalFieldStripTestOverview(groups);
    expect(total.areaM2).toBe(20);
    expect(total.tubers).toBe(50);
    expect(total.weightKg).toBe(15);
    expect(total.below50WeightPct).toBeCloseTo((11 / 15) * 100);
    expect(total.above50WeightPct).toBeCloseTo((4 / 15) * 100);

    const kgPerM2 = 15 / 20;
    expect(total.bagsPerAcre).toBeCloseTo((kgPerM2 * SQUARE_METERS_PER_ACRE) / BAG_KG);
    expect(total.expectedBags).toBeCloseTo(
      (rows[0]?.expectedBags ?? 0) + (rows[1]?.expectedBags ?? 0),
    );
    expect(total.expectedKg).toBeCloseTo((rows[0]?.expectedKg ?? 0) + (rows[1]?.expectedKg ?? 0));
    expect(total.expectedBags).not.toBeCloseTo((total.bagsPerAcre ?? 0) * 3);
    expect(totalFieldStripTestOverviewAcres(rows)).toBe(3);
  });
});

describe('sortFieldStripTestOverviewRows', () => {
  const rows = fieldStripTestOverviewRows([
    group({
      id: 'g1',
      stripTests: [
        strip({
          id: 's1',
          stripLength: '10',
          stripWidth: '1',
          tuberRecords: [record('b50', 'Below 50', 20, '8'), record('a50', 'Above 50', 5, '2')],
        }),
      ],
    }),
    group({
      id: 'g2',
      field: {
        id: 'field-2',
        name: 'South field',
        acres: '1',
        farmer: {
          id: 'farmer-2',
          name: 'Amarjit Singh',
          station: { id: 'station-1', name: 'Banda' },
          family: null,
        },
        assignedOfficer: { id: 'officer-1', name: 'Officer' },
      },
      stripTests: [
        strip({
          id: 's2',
          stripLength: '4',
          stripWidth: '1',
          tuberRecords: [record('b50', 'Below 50', 10, '3')],
        }),
      ],
    }),
  ]);

  it('sorts text columns and uses farmer then field as the tie breaker', () => {
    expect(sortFieldStripTestOverviewRows(rows).map((row) => row.farmerName)).toEqual([
      'Amarjit Singh',
      'Lakhvinder Singh',
    ]);
    expect(
      sortFieldStripTestOverviewRows(rows, { column: 'farmerName', direction: 'desc' }).map(
        (row) => row.farmerName,
      ),
    ).toEqual(['Lakhvinder Singh', 'Amarjit Singh']);
  });

  it('sorts numeric columns and keeps blank values last', () => {
    const withBlank = [
      { ...rows[0]!, bagsPerAcre: null },
      { ...rows[1]!, bagsPerAcre: 12 },
    ];

    expect(
      sortFieldStripTestOverviewRows(withBlank, { column: 'bagsPerAcre', direction: 'asc' }).map(
        (row) => row.bagsPerAcre,
      ),
    ).toEqual([12, null]);
    expect(
      sortFieldStripTestOverviewRows(rows, { column: 'weightKg', direction: 'desc' }).map(
        (row) => row.weightKg,
      ),
    ).toEqual([10, 3]);
  });

  it('toggles direction on the active column and starts a new column ascending', () => {
    expect(nextFieldOverviewSort({ column: 'farmerName', direction: 'asc' }, 'farmerName')).toEqual(
      {
        column: 'farmerName',
        direction: 'desc',
      },
    );
    expect(nextFieldOverviewSort({ column: 'farmerName', direction: 'desc' }, 'weightKg')).toEqual({
      column: 'weightKg',
      direction: 'asc',
    });
  });
});
