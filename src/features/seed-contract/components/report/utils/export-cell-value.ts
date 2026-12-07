import { SUM_AGGREGATED_COLUMN_IDS } from '@/features/seed-contract/components/report/report-columns';
import type { SeedContractReportTable } from '@/features/seed-contract/components/report/use-seed-contract-report-table';
import {
  formatContractDate,
  formatContractDateTime,
  formatSeedContractStatus,
} from '@/features/seed-contract/lib/format-seed-contract';
import { acresValue, bagsValue } from '@/features/seed-contract/lib/report-aggregates';
import type { SeedContract, SeedContractRequisition } from '@/features/seed-contract/types';

export type SeedContractReportExportRow = ReturnType<
  SeedContractReportTable['getRowModel']
>['rows'][number];
export type SeedContractReportExportColumn = ReturnType<
  SeedContractReportTable['getVisibleLeafColumns']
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
  table: SeedContractReportTable,
): SeedContractReportExportColumn[] {
  return table.getVisibleLeafColumns();
}

export function getColumnExportLabel(column: SeedContractReportExportColumn): string {
  const metaLabel = column.columnDef.meta?.filterLabel;
  if (metaLabel) return metaLabel;

  const header = column.columnDef.header;
  if (typeof header === 'string') return header;
  return column.id;
}

function leafCount(row: SeedContractReportExportRow): number {
  if (!row.getIsGrouped()) return 1;
  return row.subRows.reduce((sum, child) => sum + leafCount(child), 0);
}

export function collectExportRows(table: SeedContractReportTable): SeedContractReportExportRow[] {
  const grouping = table.state.grouping;

  if (grouping.length === 0) {
    return table.getSortedRowModel().rows;
  }

  function flattenGroupedRows(
    rows: SeedContractReportExportRow[],
  ): SeedContractReportExportRow[] {
    const result: SeedContractReportExportRow[] = [];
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

export function filteredLeafContracts(table: SeedContractReportTable): SeedContract[] {
  return table
    .getFilteredRowModel()
    .flatRows.filter((row) => !row.getIsGrouped())
    .map((row) => row.original);
}

export function countFilteredLeafRows(table: SeedContractReportTable): number {
  return filteredLeafContracts(table).length;
}

function formatRequisitionLine(requisition: SeedContractRequisition): string {
  const quantity =
    requisition.bags != null
      ? `${requisition.bags} bags`
      : requisition.acres != null
        ? `${requisition.acres} acres`
        : null;
  const parts = [
    quantity,
    formatContractDate(requisition.deliveryDate),
    formatSeedContractStatus(requisition.status),
  ].filter(Boolean);
  return parts.join(' · ');
}

function formatRequisitions(contract: SeedContract): string {
  if (contract.requisitions.length === 0) return '—';
  return contract.requisitions.map(formatRequisitionLine).join('\n');
}

function formatContractLinks(contract: SeedContract): string {
  const parts: string[] = [];
  if (contract.engContractUrl?.trim()) parts.push(`EN: ${contract.engContractUrl.trim()}`);
  if (contract.hindiContractUrl?.trim()) parts.push(`HI: ${contract.hindiContractUrl.trim()}`);
  return parts.length > 0 ? parts.join('\n') : '—';
}

function leafCellForColumn(contract: SeedContract, columnId: string): ExportCellValue {
  switch (columnId) {
    case 'family':
      return textCell(contract.farmer.family?.name?.trim() || '—');
    case 'farmer':
      return textCell(contract.farmer.name);
    case 'station':
      return textCell(contract.farmer.station.name);
    case 'variety':
      return textCell(contract.variety.name);
    case 'acres': {
      if (contract.requestedAcres == null || contract.requestedAcres === '') return emptyCell();
      return numberCell(acresValue(contract.requestedAcres), 'decimal');
    }
    case 'bags': {
      if (contract.requestedBags == null) return emptyCell();
      return numberCell(bagsValue(contract.requestedBags), 'integer');
    }
    case 'status':
      return textCell(formatSeedContractStatus(contract.status));
    case 'contractDate':
      return textCell(formatContractDate(contract.contractDate) ?? '—');
    case 'remarks':
      return textCell(contract.remarks?.trim() || '—');
    case 'requisitions':
      return textCell(formatRequisitions(contract));
    case 'contract':
      return textCell(formatContractLinks(contract));
    case 'createdBy':
      return textCell(contract.createdBy.name);
    case 'createdAt':
      return textCell(formatContractDateTime(contract.createdAt) ?? '—');
    case 'updatedAt':
      return textCell(formatContractDateTime(contract.updatedAt) ?? '—');
    default:
      return emptyCell();
  }
}

function aggregatedNumberCell(
  row: SeedContractReportExportRow,
  column: SeedContractReportExportColumn,
  format: 'integer' | 'decimal',
): ExportCellValue {
  const value = row.getValue(column.id);
  const amount = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(amount)) return emptyCell();
  return numberCell(amount, format);
}

function quantityFormat(columnId: string): 'integer' | 'decimal' {
  return columnId === 'acres' ? 'decimal' : 'integer';
}

export function getExportCellForRow(
  row: SeedContractReportExportRow,
  column: SeedContractReportExportColumn,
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
      `${indent}${label} · ${count.toLocaleString('en-IN')} ${count === 1 ? 'contract' : 'contracts'}`,
    );
  }

  if (row.getIsGrouped()) {
    if (!SUM_AGGREGATED_COLUMN_IDS.has(column.id)) {
      return emptyCell();
    }
    return aggregatedNumberCell(row, column, quantityFormat(column.id));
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
