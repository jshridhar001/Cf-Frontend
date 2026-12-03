import type { FacilityStock } from '@/features/master/types';

export const STOCK_VIEWS = ['current', 'initial', 'outgoing'] as const;

export type StockView = (typeof STOCK_VIEWS)[number];

export const ALL_GENERATIONS = 'all';

export type GenerationFilter = typeof ALL_GENERATIONS | string;

export type StockQuantity = {
  initial: number;
  current: number;
};

export type NamedRef = {
  id: string;
  name: string;
};

export type StockLookups = {
  facilities: NamedRef[];
  varieties: NamedRef[];
  sizes: NamedRef[];
  generations: NamedRef[];
};

export type StockMatrixRow = {
  id: string;
  name: string;
  /** size name -> generation id (or `all`) -> quantity */
  cells: Record<string, Record<string, StockQuantity>>;
};

export type StockOverview = {
  generations: NamedRef[];
  sizes: string[];
  varietyRows: StockMatrixRow[];
  facilityRows: StockMatrixRow[];
};

export type StockTop = {
  name: string;
  total: number;
};

const UNKNOWN_NAME = 'Unknown';

function compareNames(left: string, right: string) {
  return left.localeCompare(right, undefined, { numeric: true });
}

export function stockValue(quantity: StockQuantity, view: StockView) {
  if (view === 'initial') return quantity.initial;
  if (view === 'current') return quantity.current;
  return quantity.initial - quantity.current;
}

function sizeKey(name: string) {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

function nameMap(items: NamedRef[]) {
  return new Map(items.map((item) => [item.id, item.name]));
}

function addQuantity(
  rows: Map<string, StockMatrixRow>,
  id: string,
  name: string,
  sizeName: string,
  generationId: string,
  stock: FacilityStock,
) {
  let row = rows.get(id);
  if (!row) {
    row = { id, name, cells: {} };
    rows.set(id, row);
  }

  const cell = row.cells[sizeName] ?? {};
  row.cells[sizeName] = cell;
  for (const key of [ALL_GENERATIONS, generationId]) {
    const quantity = cell[key] ?? { initial: 0, current: 0 };
    quantity.initial += stock.initialQuantity;
    quantity.current += stock.currentQuantity;
    cell[key] = quantity;
  }
}

function sortedRows(rows: Map<string, StockMatrixRow>) {
  return [...rows.values()].sort((left, right) => compareNames(left.name, right.name));
}

export function buildStockOverview(stock: FacilityStock[], lookups: StockLookups): StockOverview {
  const facilityNames = nameMap(lookups.facilities);
  const varietyNames = nameMap(lookups.varieties);
  const sizeNames = nameMap(lookups.sizes);
  const generationNames = nameMap(lookups.generations);

  const varietyRows = new Map<string, StockMatrixRow>();
  const facilityRows = new Map<string, StockMatrixRow>();
  const sizes = new Map<string, string>();
  const generations = new Map<string, NamedRef>();

  for (const row of stock) {
    const rawSizeName = sizeNames.get(row.sizeId) ?? UNKNOWN_NAME;
    const key = sizeKey(rawSizeName);
    const sizeName = sizes.get(key) ?? rawSizeName.trim().replace(/\s+/g, ' ');
    sizes.set(key, sizeName);
    if (!generations.has(row.generationId)) {
      generations.set(row.generationId, {
        id: row.generationId,
        name: generationNames.get(row.generationId) ?? UNKNOWN_NAME,
      });
    }

    addQuantity(
      varietyRows,
      row.varietyId,
      varietyNames.get(row.varietyId) ?? UNKNOWN_NAME,
      sizeName,
      row.generationId,
      row,
    );
    addQuantity(
      facilityRows,
      row.facilityId,
      facilityNames.get(row.facilityId) ?? UNKNOWN_NAME,
      sizeName,
      row.generationId,
      row,
    );
  }

  return {
    generations: [...generations.values()].sort((left, right) =>
      compareNames(left.name, right.name),
    ),
    sizes: [...sizes.values()].sort(compareNames),
    varietyRows: sortedRows(varietyRows),
    facilityRows: sortedRows(facilityRows),
  };
}

export function cellValue(
  row: StockMatrixRow,
  sizeName: string,
  generationId: GenerationFilter,
  view: StockView,
) {
  const quantity = row.cells[sizeName]?.[generationId];
  return quantity ? stockValue(quantity, view) : 0;
}

export function rowTotal(
  row: StockMatrixRow,
  sizes: string[],
  generationId: GenerationFilter,
  view: StockView,
) {
  return sizes.reduce((total, size) => total + cellValue(row, size, generationId, view), 0);
}

export function columnTotal(
  rows: StockMatrixRow[],
  sizeName: string,
  generationId: GenerationFilter,
  view: StockView,
) {
  return rows.reduce((total, row) => total + cellValue(row, sizeName, generationId, view), 0);
}

export function grandTotal(
  rows: StockMatrixRow[],
  sizes: string[],
  generationId: GenerationFilter,
  view: StockView,
) {
  return rows.reduce((total, row) => total + rowTotal(row, sizes, generationId, view), 0);
}

/** Size columns that have at least one non-zero value for the selected generation and view. */
export function visibleSizes(
  rows: StockMatrixRow[],
  sizes: string[],
  generationId: GenerationFilter,
  view: StockView,
) {
  return sizes.filter((size) => rows.some((row) => cellValue(row, size, generationId, view) !== 0));
}

function topOf(entries: StockTop[]): StockTop | null {
  let top: StockTop | null = null;
  for (const entry of entries) {
    if (entry.total <= 0) continue;
    if (!top || entry.total > top.total) top = entry;
  }
  return top;
}

export function topRow(
  rows: StockMatrixRow[],
  sizes: string[],
  generationId: GenerationFilter,
  view: StockView,
): StockTop | null {
  return topOf(
    rows.map((row) => ({ name: row.name, total: rowTotal(row, sizes, generationId, view) })),
  );
}

export function topSize(
  rows: StockMatrixRow[],
  sizes: string[],
  generationId: GenerationFilter,
  view: StockView,
): StockTop | null {
  return topOf(
    sizes.map((size) => ({ name: size, total: columnTotal(rows, size, generationId, view) })),
  );
}

export function formatStockQuantity(value: number) {
  return value.toLocaleString('en-IN');
}

export function stockViewLabel(view: StockView) {
  if (view === 'initial') return 'Initial';
  if (view === 'outgoing') return 'Outgoing';
  return 'Current';
}
