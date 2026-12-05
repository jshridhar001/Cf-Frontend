import { format, parseISO } from 'date-fns';
import type {
  StripTestGroup,
  StripTestTableRow,
  StripTestTuberRecord,
  StripTestType,
} from '@/features/field-operations/strip-test/types';
import { formatUpTo2Decimals } from '@/lib/format-number';

export function formatStripTestDate(value: string | null) {
  if (!value) return null;
  const date = parseISO(value.slice(0, 10));
  if (Number.isNaN(date.getTime())) return value;
  return format(date, 'd MMM yyyy');
}

export function formatTuberRecords(records: StripTestTuberRecord[]) {
  if (records.length === 0) return null;
  return records
    .map(
      (record) =>
        `${formatUpTo2Decimals(record.quantity)} ${record.tuberSize.name} · ${formatUpTo2Decimals(record.weightKg)} kg`,
    )
    .join(', ');
}

export function stripTestTableRows(
  groups: StripTestGroup[],
  type: StripTestType,
): StripTestTableRow[] {
  return groups.flatMap((group) =>
    group.stripTests
      .filter((strip) => strip.type === type)
      .map((strip) => ({ id: strip.id, group, strip })),
  );
}

export function totalStripTestPlants(rows: StripTestTableRow[]) {
  return rows.reduce((total, row) => total + row.strip.numberOfPlants, 0);
}

export function totalTuberWeight(rows: StripTestTableRow[]) {
  const millis = rows.reduce((total, row) => {
    let next = total;
    for (const record of row.strip.tuberRecords) {
      const parsed = Number(record.weightKg);
      if (!Number.isFinite(parsed)) continue;
      next += Math.round(parsed * 1000);
    }
    return next;
  }, 0);

  return (millis / 1000).toFixed(2);
}
