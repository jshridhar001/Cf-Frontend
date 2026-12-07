import type { AnyActivityReportTable } from '@/features/field-operations/components/report/use-activity-report-table';
import { getColumnExportLabel } from '@/features/field-operations/components/report/utils/export-cell-value';
import { formatFacetLabel } from '@/features/field-operations/components/report/view-filters/helpers';

function formatFilterValues(
  table: AnyActivityReportTable,
  columnId: string,
  values: unknown[],
): string {
  const column = table.getColumn(columnId);
  const formatter = column?.columnDef.meta?.filterValueFormatter;
  return values.map((value) => formatFacetLabel(value, formatter)).join(', ');
}

export function buildReportFilterSummaryLines(table: AnyActivityReportTable): string[] {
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
