import type { TransferReportRow } from '@/features/transfer-stock/lib/transfer-report-rows';

export function bagsValue(value: number | null | undefined) {
  if (value == null) return 0;
  return Number.isFinite(value) ? value : 0;
}

export function formatReportBags(value: number) {
  return value.toLocaleString('en-IN');
}

export function sumTransferBags(rows: TransferReportRow[]) {
  return rows.reduce((total, row) => total + bagsValue(row.bags), 0);
}

export function formatAggregatedNumber(
  value: unknown,
  formatter: (value: number) => string,
): string {
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric)) return formatter(0);
  return formatter(numeric);
}
