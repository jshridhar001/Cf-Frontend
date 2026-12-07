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
import type { DispatchReportRow } from '@/features/seed-dispatch/lib/dispatch-report-rows';
import type { SpanLevel } from '@/features/seed-dispatch/lib/dispatch-report-spans';

export type SeedDispatchReportColumnMeta = {
  filterLabel?: string;
  filterValueFormatter?: (value: unknown) => string;
  spanLevel?: SpanLevel;
  hierarchySort?: boolean;
};

export function getFilterValueKey(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

export const farmerSearchFilterFn = constructFilterFn({
  filter: (_dataValue, filterValue, row) => {
    if (typeof filterValue !== 'string') return true;
    const query = filterValue.trim().toLowerCase();
    if (!query) return true;
    const reportRow = row.original as DispatchReportRow;
    const farmerName = reportRow.stop?.contract.farmer.name.toLowerCase() ?? '';
    const truck = reportRow.dispatch.truckNumber.toLowerCase();
    return farmerName.includes(query) || truck.includes(query);
  },
  autoRemove: (filterValue) => typeof filterValue !== 'string' || filterValue.trim() === '',
});

export const reportTableFeatures = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  columnFacetingFeature,
  columnVisibilityFeature,
  columnOrderingFeature,
  columnGroupingFeature,
  rowAggregationFeature,
  rowExpandingFeature,
  rowSortingFeature,
  columnMeta: metaHelper<SeedDispatchReportColumnMeta>(),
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

export type SeedDispatchReportTableFeatures = typeof reportTableFeatures;
