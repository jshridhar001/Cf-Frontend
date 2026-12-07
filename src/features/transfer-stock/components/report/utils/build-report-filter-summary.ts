import type { TransferStockReportTable } from '@/features/transfer-stock/components/report/use-transfer-stock-report-table';
import { formatFacetLabel } from '@/features/transfer-stock/components/report/view-filters/helpers';
import { getColumnExportLabel } from '@/features/transfer-stock/components/report/utils/export-cell-value';

function formatFilterValues(
  table: TransferStockReportTable,
  columnId: string,
  values: unknown[],
): string {
  const column = table.getColumn(columnId);
  const formatter = column?.columnDef.meta?.filterValueFormatter;
  return values.map((value) => formatFacetLabel(value, formatter)).join(', ');
}

export function buildReportFilterSummaryLines(table: TransferStockReportTable): string[] {
  const lines: string[] = [];
  const { columnFilters, globalFilter, grouping, sorting } = table.state;

  for (const filter of columnFilters) {
    if (!Array.isArray(filter.value) || filter.value.length === 0) continue;
    const column = table.getColumn(filter.id);
    const label = column ? getColumnExportLabel(column) : filter.id;
    lines.push(`${label}: ${formatFilterValues(table, filter.id, filter.value)}`);
  }

  if (typeof globalFilter === 'string' && globalFilter.trim()) {
    lines.push(`Search: “${globalFilter.trim()}”`);
  }

  if (grouping.length > 0) {
    const groupLabels = grouping.map((columnId) => {
      const column = table.getColumn(columnId);
      return column ? getColumnExportLabel(column) : columnId;
    });
    lines.push(`Grouped by: ${groupLabels.join(' → ')}`);
  }

  if (sorting.length > 0) {
    const sortLabels = sorting.map((sort) => {
      const column = table.getColumn(sort.id);
      const label = column ? getColumnExportLabel(column) : sort.id;
      return `${label} (${sort.desc ? 'desc' : 'asc'})`;
    });
    lines.push(`Sorted by: ${sortLabels.join(', ')}`);
  }

  return lines;
}
