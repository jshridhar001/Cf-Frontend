import { SUM_AGGREGATED_COLUMN_IDS } from '@/features/transfer-stock/components/report/report-columns';
import type { TransferStockReportTable } from '@/features/transfer-stock/components/report/use-transfer-stock-report-table';
import { bagsValue } from '@/features/transfer-stock/lib/report-aggregates';
import type { TransferReportRow } from '@/features/transfer-stock/lib/transfer-report-rows';
import {
  formatStockTransferStatus,
  formatTransferDate,
} from '@/features/transfer-stock/types';
import { formatSeedSize } from '@/lib/format-seed-size';

export type TransferStockReportExportRow = ReturnType<
  TransferStockReportTable['getRowModel']
>['rows'][number];
export type TransferStockReportExportColumn = ReturnType<
  TransferStockReportTable['getVisibleLeafColumns']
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
  table: TransferStockReportTable,
): TransferStockReportExportColumn[] {
  return table.getVisibleLeafColumns();
}

export function getColumnExportLabel(column: TransferStockReportExportColumn): string {
  const metaLabel = column.columnDef.meta?.filterLabel;
  if (metaLabel) return metaLabel;

  const header = column.columnDef.header;
  if (typeof header === 'string') return header;
  return column.id;
}

function leafCount(row: TransferStockReportExportRow): number {
  if (!row.getIsGrouped()) return 1;
  return row.subRows.reduce((sum, child) => sum + leafCount(child), 0);
}

export function collectExportRows(table: TransferStockReportTable): TransferStockReportExportRow[] {
  const grouping = table.state.grouping;

  if (grouping.length === 0) {
    return table.getSortedRowModel().rows;
  }

  function flattenGroupedRows(
    rows: TransferStockReportExportRow[],
  ): TransferStockReportExportRow[] {
    const result: TransferStockReportExportRow[] = [];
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

export function filteredLeafRows(table: TransferStockReportTable): TransferReportRow[] {
  return table
    .getFilteredRowModel()
    .flatRows.filter((row) => !row.getIsGrouped())
    .map((row) => row.original);
}

export function countFilteredLeafRows(table: TransferStockReportTable): number {
  return filteredLeafRows(table).length;
}

function leafCellForColumn(row: TransferReportRow, columnId: string): ExportCellValue {
  switch (columnId) {
    case 'transferDate':
      return textCell(formatTransferDate(row.transferDate ?? row.createdAt));
    case 'fromFarmer':
      return textCell(row.fromFarmerName);
    case 'toFarmer':
      return textCell(row.toFarmerName);
    case 'toLocation':
      return textCell(row.toLocation);
    case 'truckNumber':
      return textCell(row.truckNumber?.trim() || '—');
    case 'status':
      return textCell(formatStockTransferStatus(row.status));
    case 'variety':
      return textCell(row.varietyName);
    case 'size':
      return textCell(formatSeedSize(row.sizeName));
    case 'generation':
      return textCell(row.generationName);
    case 'bags':
      return numberCell(bagsValue(row.bags), 'integer');
    case 'remarks':
      return textCell(row.remarks?.trim() || '—');
    default:
      return emptyCell();
  }
}

function aggregatedNumberCell(
  row: TransferStockReportExportRow,
  column: TransferStockReportExportColumn,
): ExportCellValue {
  const value = row.getValue(column.id);
  const amount = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(amount)) return emptyCell();
  return numberCell(amount, 'integer');
}

export function getExportCellForRow(
  row: TransferStockReportExportRow,
  column: TransferStockReportExportColumn,
): ExportCellValue {
  const cell = row.getVisibleCells().find((item) => item.column.id === column.id);

  if (cell?.getIsPlaceholder()) {
    return emptyCell();
  }

  if (cell?.getIsGrouped()) {
    const raw = row.getValue(column.id);
    const label = raw == null || raw === '' ? 'Blank' : String(raw);
    const count = leafCount(row);
    const indent = '  '.repeat(row.depth);
    return textCell(
      `${indent}${label} · ${count.toLocaleString('en-IN')} ${count === 1 ? 'line' : 'lines'}`,
    );
  }

  if (row.getIsGrouped()) {
    if (!SUM_AGGREGATED_COLUMN_IDS.has(column.id)) {
      return emptyCell();
    }
    return aggregatedNumberCell(row, column);
  }

  return leafCellForColumn(row.original, column.id);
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
