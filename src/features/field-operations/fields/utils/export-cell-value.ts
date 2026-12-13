import {
  FIELD_COLUMN_GROUP_TITLE,
  FIELD_LEAF_SPECS,
  FIELD_MAP_COLUMN_ID,
  FIELDS_DECIMAL_COLUMN_IDS,
} from '@/features/field-operations/fields/components/field-report-columns';
import type { FieldsListTable } from '@/features/field-operations/fields/components/use-fields-list-table';
import {
  buildFieldGrid,
  type FieldLaneId,
  type FieldLaneItems,
  type FieldPlacement,
} from '@/features/field-operations/fields/lib/build-field-grid';
import type { FieldMaster } from '@/features/field-operations/fields/types';
import {
  formatActivityReportDate,
  formatActivityReportDateTime,
} from '@/features/field-operations/lib/report/format-report-date';
import { numberValue } from '@/features/field-operations/lib/report/report-aggregates';

export type FieldsExportColumn = ReturnType<FieldsListTable['getVisibleLeafColumns']>[number];
export type FieldsExportRow = ReturnType<FieldsListTable['getSortedRowModel']>['rows'][number];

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

function optionalText(value: string | null | undefined): ExportCellValue {
  if (value == null || value === '') return emptyCell();
  return textCell(value);
}

function optionalDate(value: string | null | undefined): ExportCellValue {
  if (!value) return emptyCell();
  return textCell(formatActivityReportDate(value) ?? value);
}

function optionalNumber(
  value: string | number | null | undefined,
  format: 'integer' | 'decimal',
): ExportCellValue {
  if (value == null || value === '') return emptyCell();
  const amount = typeof value === 'number' ? value : numberValue(value);
  if (!Number.isFinite(amount)) return emptyCell();
  return numberCell(amount, format);
}

export function getExportVisibleColumns(table: FieldsListTable): FieldsExportColumn[] {
  return table.getVisibleLeafColumns().filter((column) => column.id !== FIELD_MAP_COLUMN_ID);
}

export function getColumnExportLabel(column: FieldsExportColumn): string {
  const metaLabel = column.columnDef.meta?.filterLabel;
  if (metaLabel) return metaLabel;

  const header = column.columnDef.header;
  if (typeof header === 'string') return header;
  return column.id;
}

export function getColumnGroupTitle(columnId: string): string {
  return FIELD_COLUMN_GROUP_TITLE.get(columnId) ?? '';
}

export function filteredLeafFieldRows(table: FieldsListTable): FieldsExportRow[] {
  return table.getFilteredRowModel().flatRows.filter((row) => !row.getIsGrouped());
}

export function countFilteredFields(table: FieldsListTable): number {
  return filteredLeafFieldRows(table).length;
}

function leafCount(row: FieldsExportRow): number {
  if (!row.getIsGrouped()) return 1;
  return row.subRows.reduce((sum, child) => sum + leafCount(child), 0);
}

function groupExportLabel(row: FieldsExportRow): string {
  const groupedCell = row.getVisibleCells().find((cell) => cell.getIsGrouped());
  const raw = groupedCell?.getValue() ?? row.getValue(row.groupingColumnId ?? '');
  const label = raw == null || raw === '' ? 'Blank' : String(raw);
  const count = leafCount(row);
  const indent = '  '.repeat(row.depth);
  return `${indent}${label} · ${count.toLocaleString('en-IN')} ${count === 1 ? 'field' : 'fields'}`;
}

function flattenExportModelRows(rows: FieldsExportRow[]): FieldsExportRow[] {
  const result: FieldsExportRow[] = [];
  for (const row of rows) {
    result.push(row);
    if (row.getIsGrouped() && row.subRows.length > 0) {
      result.push(...flattenExportModelRows(row.subRows));
    }
  }
  return result;
}

export function collectGroupedExportRows(table: FieldsListTable): FieldsExportRow[] {
  const grouping = table.state.grouping;
  if (grouping.length === 0) {
    return table.getSortedRowModel().rows;
  }
  return flattenExportModelRows(table.getSortedRowModel().rows);
}

type LaneSerializer<L extends FieldLaneId> = (
  item: FieldLaneItems[L],
  columnId: string,
) => ExportCellValue;

const fieldSerializers: { [K in FieldLaneId]: LaneSerializer<K> } = {
  field: (field, columnId) => {
    switch (columnId) {
      case 'field_name':
        return textCell(field.name);
      case 'field_farmer':
        return textCell(field.farmer.name);
      case 'field_station':
        return optionalText(field.farmer.station?.name);
      case 'field_officer':
        return textCell(field.assignedOfficer.name);
      case 'field_acres':
        return optionalNumber(field.acres, 'decimal');
      case 'field_system_entry_date':
        return optionalText(formatActivityReportDateTime(field.createdAt) ?? undefined);
      default:
        return emptyCell();
    }
  },
  plantation: (plantation, columnId) => {
    switch (columnId) {
      case 'plantation_variety':
        return textCell(plantation.variety.name);
      case 'plantation_size':
        return textCell(plantation.size.name);
      case 'plantation_bags':
        return optionalNumber(plantation.bagCount, 'integer');
      case 'plantation_acres':
        return optionalNumber(plantation.acresPlanted, 'decimal');
      case 'plantation_start':
        return optionalDate(plantation.startDate);
      case 'plantation_end':
        return optionalDate(plantation.endDate);
      case 'plantation_remarks':
        return optionalText(plantation.remarks);
      default:
        return emptyCell();
    }
  },
  irrigation: (irrigation, columnId) => {
    switch (columnId) {
      case 'irrigation_cycle':
        return optionalNumber(irrigation.cycleNumber, 'integer');
      case 'irrigation_start':
        return optionalDate(irrigation.startDate);
      case 'irrigation_end':
        return optionalDate(irrigation.endDate);
      case 'irrigation_remarks':
        return optionalText(irrigation.remarks);
      default:
        return emptyCell();
    }
  },
  rouging: (rouging, columnId) => {
    switch (columnId) {
      case 'rouging_start':
        return optionalDate(rouging.startDate);
      case 'rouging_end':
        return optionalDate(rouging.endDate);
      case 'rouging_virus':
        return optionalNumber(rouging.virusInfectedPlantsRemoved, 'decimal');
      case 'rouging_offVariety':
        return optionalNumber(rouging.offVarietyTypeRemoval, 'decimal');
      case 'rouging_remarks':
        return optionalText(rouging.remarks);
      default:
        return emptyCell();
    }
  },
  dehaulming: (dehaulming, columnId) => {
    switch (columnId) {
      case 'dehaulming_start':
        return optionalDate(dehaulming.startDate);
      case 'dehaulming_end':
        return optionalDate(dehaulming.endDate);
      case 'dehaulming_remarks':
        return optionalText(dehaulming.remarks);
      default:
        return emptyCell();
    }
  },
  stripTestPre: (row, columnId) => serializeStrip(row, columnId, 'stripTestPre'),
  stripTestPost: (row, columnId) => serializeStrip(row, columnId, 'stripTestPost'),
  tuberPre: (row, columnId) => serializeTuber(row, columnId, 'tuberPre'),
  tuberPost: (row, columnId) => serializeTuber(row, columnId, 'tuberPost'),
  fieldVisit: (visit, columnId) => {
    switch (columnId) {
      case 'fieldVisit_start':
        return optionalDate(visit.startDate);
      case 'fieldVisit_end':
        return optionalDate(visit.endDate);
      case 'fieldVisit_observations':
        return optionalText(visit.observations);
      case 'fieldVisit_by':
        return textCell(visit.createdBy.name);
      default:
        return emptyCell();
    }
  },
};

function serializeStrip(
  row: FieldLaneItems['stripTestPre'],
  columnId: string,
  prefix: 'stripTestPre' | 'stripTestPost',
): ExportCellValue {
  switch (columnId) {
    case `${prefix}_group`:
      return textCell(row.groupName);
    case `${prefix}_start`:
      return optionalDate(row.strip.startDate);
    case `${prefix}_end`:
      return optionalDate(row.strip.endDate);
    case `${prefix}_length`:
      return optionalNumber(row.strip.stripLength, 'decimal');
    case `${prefix}_width`:
      return optionalNumber(row.strip.stripWidth, 'decimal');
    case `${prefix}_plants`:
      return optionalNumber(row.strip.numberOfPlants, 'integer');
    case `${prefix}_stems`:
      return optionalNumber(row.strip.stemsPerPlant, 'integer');
    case `${prefix}_remarks`:
      return optionalText(row.strip.remarks);
    default:
      return emptyCell();
  }
}

function serializeTuber(
  row: FieldLaneItems['tuberPre'],
  columnId: string,
  prefix: 'tuberPre' | 'tuberPost',
): ExportCellValue {
  switch (columnId) {
    case `${prefix}_size`:
      return textCell(row.tuber.tuberSize.name);
    case `${prefix}_quantity`:
      return optionalNumber(row.tuber.quantity, 'integer');
    case `${prefix}_weight`:
      return optionalNumber(row.tuber.weightKg, 'decimal');
    default:
      return emptyCell();
  }
}

function cellFromPlacement(
  columnId: string,
  placement: FieldPlacement<unknown>,
  lane: FieldLaneId,
): ExportCellValue {
  if (placement.kind === 'empty' || placement.kind === 'covered') {
    return emptyCell();
  }

  const serialize = fieldSerializers[lane] as LaneSerializer<FieldLaneId>;
  return serialize(placement.item as FieldLaneItems[FieldLaneId], columnId);
}

export function getExportCellForGridRow(
  field: FieldMaster,
  columnId: string,
  rowIndex: number,
  grid = buildFieldGrid(field),
): ExportCellValue {
  const spec = FIELD_LEAF_SPECS.get(columnId);
  if (!spec || columnId === FIELD_MAP_COLUMN_ID) return emptyCell();

  const placement = grid.lanes[spec.lane][rowIndex] as FieldPlacement<unknown> | undefined;
  if (!placement) return emptyCell();

  // Field lane spans the whole block in the UI — repeat values on every Excel row.
  if (spec.lane === 'field') {
    return fieldSerializers.field(field, columnId);
  }

  return cellFromPlacement(columnId, placement, spec.lane);
}

export function collectExportBodyRows(
  table: FieldsListTable,
  columns: FieldsExportColumn[],
): Array<{
  values: Array<string | number>;
  formats: Array<'integer' | 'decimal' | undefined>;
  isGroupedOrAggregatedRow: boolean;
}> {
  const columnIds = columns.map((column) => column.id);
  const rows: Array<{
    values: Array<string | number>;
    formats: Array<'integer' | 'decimal' | undefined>;
    isGroupedOrAggregatedRow: boolean;
  }> = [];

  for (const row of collectGroupedExportRows(table)) {
    if (row.getIsGrouped()) {
      const values = columnIds.map((_, index) => (index === 0 ? groupExportLabel(row) : ''));
      rows.push({
        values,
        formats: columnIds.map(() => undefined),
        isGroupedOrAggregatedRow: true,
      });
      continue;
    }

    const field = row.original;
    const grid = buildFieldGrid(field);

    for (let rowIndex = 0; rowIndex < grid.height; rowIndex += 1) {
      const cells = columnIds.map((columnId) =>
        getExportCellForGridRow(field, columnId, rowIndex, grid),
      );
      rows.push({
        values: cells.map(exportCellValueToPrimitive),
        formats: cells.map(getExportNumberFormat),
        isGroupedOrAggregatedRow: false,
      });
    }
  }

  return rows;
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
  fields,
}: {
  headers: string[];
  columnIds: string[];
  fields: FieldMaster[];
}): Array<string | number> {
  const totals: Array<string | number> = headers.map(() => '');
  if (headers.length === 0) return totals;

  totals[0] = 'Total';

  for (let index = 0; index < columnIds.length; index += 1) {
    const columnId = columnIds[index];
    if (!columnId) continue;

    if (columnId === 'field_acres') {
      totals[index] = fields.reduce((sum, field) => sum + numberValue(field.acres), 0);
      continue;
    }

    if (columnId === 'plantation_bags') {
      totals[index] = fields.reduce(
        (sum, field) =>
          sum + field.plantations.reduce((inner, plantation) => inner + plantation.bagCount, 0),
        0,
      );
      continue;
    }

    if (columnId === 'plantation_acres') {
      totals[index] = fields.reduce(
        (sum, field) =>
          sum +
          field.plantations.reduce(
            (inner, plantation) => inner + numberValue(plantation.acresPlanted),
            0,
          ),
        0,
      );
    }
  }

  return totals;
}

export function isDecimalExportColumn(columnId: string): boolean {
  return FIELDS_DECIMAL_COLUMN_IDS.has(columnId);
}
