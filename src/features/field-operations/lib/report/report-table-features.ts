import {
  aggregationFn_sum,
  columnFacetingFeature,
  columnFilteringFeature,
  columnGroupingFeature,
  columnOrderingFeature,
  columnVisibilityFeature,
  constructFilterFn,
  createExpandedRowModel,
  createFacetedRowModel,
  createFacetedUniqueValues,
  createFilteredRowModel,
  createGroupedRowModel,
  createSortedRowModel,
  globalFilteringFeature,
  metaHelper,
  rowAggregationFeature,
  rowExpandingFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
} from '@tanstack/react-table';
import { selectedValuesFilterFn } from '@/features/master/farmers/lib/filter-fns';

export type ActivityReportColumnMeta = {
  filterLabel?: string;
  filterValueFormatter?: (value: unknown) => string;
};

export function getFilterValueKey(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function farmerNameFromRow(original: unknown): string {
  if (!original || typeof original !== 'object') return '';
  const row = original as {
    field?: { farmer?: { name?: string } };
    group?: { field?: { farmer?: { name?: string } } };
  };
  return row.field?.farmer?.name ?? row.group?.field?.farmer?.name ?? '';
}

export const farmerSearchFilterFn = constructFilterFn({
  filter: (_dataValue, filterValue, row) => {
    if (typeof filterValue !== 'string') return true;
    const query = filterValue.trim().toLowerCase();
    if (!query) return true;
    return farmerNameFromRow(row.original).toLowerCase().includes(query);
  },
  autoRemove: (filterValue) => typeof filterValue !== 'string' || filterValue.trim() === '',
});

export const activityReportTableFeatures = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  columnFacetingFeature,
  columnVisibilityFeature,
  columnOrderingFeature,
  columnGroupingFeature,
  rowAggregationFeature,
  rowExpandingFeature,
  rowSortingFeature,
  columnMeta: metaHelper<ActivityReportColumnMeta>(),
  filteredRowModel: createFilteredRowModel(),
  facetedRowModel: createFacetedRowModel(),
  facetedUniqueValues: createFacetedUniqueValues(),
  groupedRowModel: createGroupedRowModel(),
  expandedRowModel: createExpandedRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns: {
    selectedValues: selectedValuesFilterFn,
    farmerSearch: farmerSearchFilterFn,
  },
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
  aggregationFns: {
    sum: aggregationFn_sum,
  },
});

export type ActivityReportTableFeatures = typeof activityReportTableFeatures;
