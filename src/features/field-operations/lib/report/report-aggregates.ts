import { formatUpTo2Decimals } from '@/lib/format-number';

export function numberValue(value: string | number | null | undefined): number {
  if (value == null || value === '') return 0;
  const amount = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(amount) ? amount : 0;
}

export function formatAggregatedNumber(
  value: unknown,
  format: (amount: number) => string,
): string {
  const amount = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(amount)) return '—';
  return format(amount);
}

export function formatReportInteger(amount: number): string {
  return amount.toLocaleString('en-IN');
}

export function formatReportDecimal(amount: number): string {
  return formatUpTo2Decimals(amount);
}

export function sumNumericField<T>(
  rows: T[],
  read: (row: T) => string | number | null | undefined,
): number {
  return rows.reduce((total, row) => total + numberValue(read(row)), 0);
}
