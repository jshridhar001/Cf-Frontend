import {
  type DispatchReportRow,
  dispatchStopKey,
} from '@/features/seed-dispatch/lib/dispatch-report-rows';

export function bagsValue(value: number | null | undefined) {
  if (value == null) return 0;
  return Number.isFinite(value) ? value : 0;
}

export function acresValue(value: string | number | null | undefined) {
  if (value == null || value === '') return 0;
  const numeric = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

export function formatReportBags(value: number) {
  return value.toLocaleString('en-IN');
}

export function formatReportAcres(value: number) {
  return (Math.round(value * 100) / 100).toFixed(2);
}

export function formatAggregatedNumber(
  value: unknown,
  formatter: (value: number) => string,
): string {
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric)) return formatter(0);
  return formatter(numeric);
}

function uniqueStops(rows: DispatchReportRow[]) {
  const byKey = new Map<string, DispatchReportRow>();
  for (const row of rows) {
    const key = dispatchStopKey(row);
    if (!byKey.has(key)) byKey.set(key, row);
  }
  return [...byKey.values()];
}

export function sumDispatchedQuantity(rows: DispatchReportRow[]) {
  return rows.reduce((total, row) => total + bagsValue(row.line?.bagQuantity), 0);
}

export function sumContractBagsFromRows(rows: DispatchReportRow[]) {
  return uniqueStops(rows).reduce(
    (total, row) => total + bagsValue(row.stop?.contract.requestedBags),
    0,
  );
}

export function sumContractAcresFromRows(rows: DispatchReportRow[]) {
  const cents = uniqueStops(rows).reduce(
    (total, row) => total + Math.round(acresValue(row.stop?.contract.requestedAcres) * 100),
    0,
  );
  return cents / 100;
}

export function sumRequestedBagsFromRows(rows: DispatchReportRow[]) {
  return uniqueStops(rows).reduce(
    (total, row) => total + bagsValue(row.stop?.requisition?.bags),
    0,
  );
}

export function sumRequestedAcresFromRows(rows: DispatchReportRow[]) {
  const cents = uniqueStops(rows).reduce(
    (total, row) => total + Math.round(acresValue(row.stop?.requisition?.acres) * 100),
    0,
  );
  return cents / 100;
}

/** Aggregation helper for TanStack group rows: de-dupe stop-level bag fields. */
export function aggregateUniqueStopBags(
  rows: ReadonlyArray<{ original: DispatchReportRow }>,
  read: (row: DispatchReportRow) => number | null | undefined,
) {
  const seen = new Set<string>();
  let total = 0;
  for (const row of rows) {
    const key = dispatchStopKey(row.original);
    if (seen.has(key)) continue;
    seen.add(key);
    total += bagsValue(read(row.original));
  }
  return total;
}

/** Aggregation helper for TanStack group rows: de-dupe stop-level acre fields. */
export function aggregateUniqueStopAcres(
  rows: ReadonlyArray<{ original: DispatchReportRow }>,
  read: (row: DispatchReportRow) => string | number | null | undefined,
) {
  const seen = new Set<string>();
  let cents = 0;
  for (const row of rows) {
    const key = dispatchStopKey(row.original);
    if (seen.has(key)) continue;
    seen.add(key);
    cents += Math.round(acresValue(read(row.original)) * 100);
  }
  return cents / 100;
}
