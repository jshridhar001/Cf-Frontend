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
import type { TransferReportRow } from '@/features/transfer-stock/lib/transfer-report-rows';

export type TransferStockReportColumnMeta = {
  filterLabel?: string;
  filterValueFormatter?: (value: unknown) => string;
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
    const reportRow = row.original as TransferReportRow;
    const haystack = [
      reportRow.fromFarmerName,
      reportRow.toFarmerName,
      reportRow.truckNumber,
      reportRow.toLocation,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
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
  columnMeta: metaHelper<TransferStockReportColumnMeta>(),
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

export type TransferStockReportTableFeatures = typeof reportTableFeatures;
