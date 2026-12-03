import { describe, expect, it } from 'vitest';
import {
  ALL_GENERATIONS,
  buildStockOverview,
  columnTotal,
  grandTotal,
  rowTotal,
  type StockLookups,
  stockValue,
  topRow,
  topSize,
  visibleSizes,
} from '@/features/cold-storage/lib/stock-overview';
import type { FacilityStock } from '@/features/master/types';

const lookups: StockLookups = {
  facilities: [
    { id: 'f1', name: 'Cold store 1' },
    { id: 'f2', name: 'Cold store 2' },
  ],
  varieties: [
    { id: 'v1', name: 'Kufri Jyoti' },
    { id: 'v2', name: 'Atlantic' },
  ],
  sizes: [
    { id: 's1', name: 'Goli' },
    { id: 's2', name: 'Goli' },
    { id: 's3', name: 'Seed' },
  ],
  generations: [
    { id: 'g1', name: 'G1' },
    { id: 'g2', name: 'G2' },
  ],
};

function stock(
  facilityId: string,
  varietyId: string,
  sizeId: string,
  generationId: string,
  initialQuantity: number,
  currentQuantity: number,
): FacilityStock {
  return {
    id: `${facilityId}-${varietyId}-${sizeId}-${generationId}`,
    facilityId,
    varietyId,
    sizeId,
    generationId,
    initialQuantity,
    currentQuantity,
    createdAt: '2026-10-01T00:00:00.000Z',
    updatedAt: '2026-10-01T00:00:00.000Z',
  };
}

const rows = [
  stock('f1', 'v1', 's1', 'g1', 100, 60),
  stock('f1', 'v1', 's3', 'g2', 50, 50),
  stock('f2', 'v1', 's1', 'g1', 20, 10),
  stock('f2', 'v2', 's2', 'g2', 40, 25),
];

describe('stockValue', () => {
  it('derives outgoing as initial minus current', () => {
    const quantity = { initial: 100, current: 60 };
    expect(stockValue(quantity, 'initial')).toBe(100);
    expect(stockValue(quantity, 'current')).toBe(60);
    expect(stockValue(quantity, 'outgoing')).toBe(40);
  });
});

describe('buildStockOverview', () => {
  const overview = buildStockOverview(rows, lookups);

  it('merges size columns by name and sorts names', () => {
    expect(overview.sizes).toEqual(['Goli', 'Seed']);
    expect(overview.generations.map((generation) => generation.name)).toEqual(['G1', 'G2']);
    expect(overview.varietyRows.map((row) => row.name)).toEqual(['Atlantic', 'Kufri Jyoti']);
    expect(overview.facilityRows.map((row) => row.name)).toEqual(['Cold store 1', 'Cold store 2']);
  });

  it('totals per row, column, and generation', () => {
    const kufri = overview.varietyRows.find((row) => row.name === 'Kufri Jyoti');
    if (!kufri) throw new Error('missing row');

    expect(rowTotal(kufri, overview.sizes, ALL_GENERATIONS, 'current')).toBe(120);
    expect(rowTotal(kufri, overview.sizes, ALL_GENERATIONS, 'initial')).toBe(170);
    expect(rowTotal(kufri, overview.sizes, ALL_GENERATIONS, 'outgoing')).toBe(50);
    expect(rowTotal(kufri, overview.sizes, 'g2', 'current')).toBe(50);
    expect(columnTotal(overview.varietyRows, 'Goli', ALL_GENERATIONS, 'current')).toBe(95);
  });

  it('keeps variety and facility grand totals equal', () => {
    for (const view of ['current', 'initial', 'outgoing'] as const) {
      expect(grandTotal(overview.varietyRows, overview.sizes, ALL_GENERATIONS, view)).toBe(
        grandTotal(overview.facilityRows, overview.sizes, ALL_GENERATIONS, view),
      );
    }
  });

  it('finds the top variety and size, ignoring empty totals', () => {
    expect(topRow(overview.varietyRows, overview.sizes, ALL_GENERATIONS, 'current')).toEqual({
      name: 'Kufri Jyoti',
      total: 120,
    });
    expect(topSize(overview.varietyRows, overview.sizes, ALL_GENERATIONS, 'current')).toEqual({
      name: 'Goli',
      total: 95,
    });
    expect(topRow([], [], ALL_GENERATIONS, 'current')).toBeNull();
  });
});

describe('size columns', () => {
  it('merges sizes whose names differ only by case or spacing', () => {
    const overview = buildStockOverview(
      [stock('f1', 'v1', 'a', 'g1', 10, 10), stock('f1', 'v1', 'b', 'g1', 5, 5)],
      {
        ...lookups,
        sizes: [
          { id: 'a', name: '30-35' },
          { id: 'b', name: ' 30-35 ' },
        ],
      },
    );

    expect(overview.sizes).toEqual(['30-35']);
    expect(rowTotal(overview.varietyRows[0], overview.sizes, ALL_GENERATIONS, 'current')).toBe(15);
  });

  it('hides sizes with no non-zero value for the selected generation and view', () => {
    const overview = buildStockOverview(
      [stock('f1', 'v1', 's1', 'g1', 100, 100), stock('f1', 'v1', 's3', 'g2', 50, 0)],
      lookups,
    );
    const { varietyRows, sizes } = overview;

    expect(visibleSizes(varietyRows, sizes, ALL_GENERATIONS, 'current')).toEqual(['Goli']);
    expect(visibleSizes(varietyRows, sizes, ALL_GENERATIONS, 'outgoing')).toEqual(['Seed']);
    expect(visibleSizes(varietyRows, sizes, 'g2', 'current')).toEqual([]);
  });
});
