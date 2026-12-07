import type { AnyActivityReportTable } from '@/features/field-operations/components/report/use-activity-report-table';
import {
  formatActivityReportDate,
  formatActivityReportDateTime,
} from '@/features/field-operations/lib/report/format-report-date';
import { numberValue } from '@/features/field-operations/lib/report/report-aggregates';

export type ActivityReportExportRow = ReturnType<
  AnyActivityReportTable['getRowModel']
>['rows'][number];
export type ActivityReportExportColumn = ReturnType<
  AnyActivityReportTable['getVisibleLeafColumns']
>[number];

export type ExportCellValue =
  | { kind: 'empty' }
  | { kind: 'text'; value: string }
  | { kind: 'number'; value: number; format?: 'integer' | 'decimal' };

function emptyCell(): ExportCellValue {
  return { kind: 'empty' };
}

function textCell(value: string): ExportCellValue {
  return { kind: 'text', value };
}

function numberCell(value: number, format: 'integer' | 'decimal' = 'integer'): ExportCellValue {
  return { kind: 'number', value, format };
}

export function getExportVisibleColumns(
  table: AnyActivityReportTable,
): ActivityReportExportColumn[] {
  return table.getVisibleLeafColumns();
}

export function getColumnExportLabel(column: ActivityReportExportColumn): string {
  const metaLabel = column.columnDef.meta?.filterLabel;
  if (metaLabel) return metaLabel;

  const header = column.columnDef.header;
  if (typeof header === 'string') return header;
  return column.id;
}

function leafCount(row: ActivityReportExportRow): number {
  if (!row.getIsGrouped()) return 1;
  return row.subRows.reduce((sum, child) => sum + leafCount(child), 0);
}

export function collectExportRows(table: AnyActivityReportTable): ActivityReportExportRow[] {
  const grouping = table.state.grouping;

  if (grouping.length === 0) {
    return table.getSortedRowModel().rows;
  }

  function flattenGroupedRows(rows: ActivityReportExportRow[]): ActivityReportExportRow[] {
    const result: ActivityReportExportRow[] = [];
    for (const row of rows) {
      result.push(row);
      if (row.subRows.length > 0) {
        result.push(...flattenGroupedRows(row.subRows));
      }
    }
    return result;
  }

  return flattenGroupedRows(table.getSortedRowModel().rows);
}

export function filteredLeafRows(table: AnyActivityReportTable): unknown[] {
  return table
    .getFilteredRowModel()
    .flatRows.filter((row) => !row.getIsGrouped())
    .map((row) => row.original);
}

export function countFilteredLeafRows(table: AnyActivityReportTable): number {
  return filteredLeafRows(table).length;
}

function leafCellFromValue(
  value: unknown,
  columnId: string,
  options: {
    sumColumnIds: Set<string>;
    decimalColumnIds: Set<string>;
    dateColumnIds: Set<string>;
  },
): ExportCellValue {
  if (value == null || value === '') return emptyCell();

  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return emptyCell();
    return numberCell(value, options.decimalColumnIds.has(columnId) ? 'decimal' : 'integer');
  }

  if (typeof value === 'boolean') {
    return textCell(value ? 'Yes' : 'No');
  }

  if (columnId === 'createdAt' && typeof value === 'string') {
    return textCell(formatActivityReportDateTime(value) ?? '—');
  }

  if (options.dateColumnIds.has(columnId) && typeof value === 'string') {
    return textCell(formatActivityReportDate(value) ?? '—');
  }

  if (options.sumColumnIds.has(columnId)) {
    const amount = numberValue(typeof value === 'string' || typeof value === 'number' ? value : null);
    if (typeof value === 'string' && value.trim() !== '' && amount === 0 && Number(value) !== 0) {
      return textCell(String(value));
    }
    if (typeof value === 'string' && value.trim() === '') return emptyCell();
    if (typeof value === 'string' || typeof value === 'number') {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) {
        return numberCell(parsed, options.decimalColumnIds.has(columnId) ? 'decimal' : 'integer');
      }
    }
  }

  return textCell(String(value));
}

function aggregatedNumberCell(
  row: ActivityReportExportRow,
  column: ActivityReportExportColumn,
  format: 'integer' | 'decimal',
): ExportCellValue {
  const value = row.getValue(column.id);
  const amount = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(amount)) return emptyCell();
  return numberCell(amount, format);
}

export function getExportCellForRow(
  row: ActivityReportExportRow,
  column: ActivityReportExportColumn,
  options: {
    rowNoun: { singular: string; plural: string };
    sumColumnIds: Set<string>;
    decimalColumnIds: Set<string>;
    dateColumnIds: Set<string>;
  },
): ExportCellValue {
  const cell = row.getVisibleCells().find((item) => item.column.id === column.id);

  if (cell?.getIsPlaceholder()) {
    return emptyCell();
  }

  if (cell?.getIsGrouped()) {
    const raw = row.getValue(column.id);
    const formatted =
      options.dateColumnIds.has(column.id) && typeof raw === 'string'
        ? formatActivityReportDate(raw)
        : null;
    const label =
      raw == null || raw === '' ? 'Blank' : (formatted ?? String(raw));
    const count = leafCount(row);
    const indent = '  '.repeat(row.depth);
    return textCell(
      `${indent}${label} · ${count.toLocaleString('en-IN')} ${
        count === 1 ? options.rowNoun.singular : options.rowNoun.plural
      }`,
    );
  }

  if (row.getIsGrouped()) {
    if (!options.sumColumnIds.has(column.id)) {
      return emptyCell();
    }
    return aggregatedNumberCell(
      row,
      column,
      options.decimalColumnIds.has(column.id) ? 'decimal' : 'integer',
    );
  }

  return leafCellFromValue(row.getValue(column.id), column.id, options);
}

export function exportCellValueToPrimitive(cell: ExportCellValue): string | number {
  if (cell.kind === 'empty') return '';
  if (cell.kind === 'number') return cell.value;
  return cell.value;
}

export function getExportNumberFormat(cell: ExportCellValue): 'integer' | 'decimal' | undefined {
  if (cell.kind !== 'number') return undefined;
  return cell.format ?? 'integer';
}

export function buildTotalsValues({
  headers,
  columnIds,
  leaves,
  sumColumnIds,
  sumValue,
}: {
  headers: string[];
  columnIds: string[];
  leaves: unknown[];
  sumColumnIds: Set<string>;
  sumValue: (columnId: string, leaves: unknown[]) => number | null;
}): Array<string | number> {
  const totals: Array<string | number> = headers.map(() => '');
  if (headers.length === 0) return totals;

  totals[0] = 'Total';

  for (let index = 0; index < columnIds.length; index += 1) {
    const columnId = columnIds[index];
    if (!columnId || !sumColumnIds.has(columnId)) continue;
    const value = sumValue(columnId, leaves);
    if (value != null) totals[index] = value;
  }

  return totals;
}
