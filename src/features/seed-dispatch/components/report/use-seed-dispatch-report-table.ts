import {
  type ColumnFiltersState,
  type ColumnOrderState,
  type ColumnVisibilityState,
  type ExpandedState,
  functionalUpdate,
  type GroupingState,
  type OnChangeFn,
  type SortingState,
  useTable,
} from '@tanstack/react-table';
import { useMemo, useState } from 'react';
import { createSeedDispatchReportColumns } from '@/features/seed-dispatch/components/report/report-columns';
import type { DispatchReportRow } from '@/features/seed-dispatch/lib/dispatch-report-rows';
import { getColumnPreferences } from '@/features/seed-dispatch/lib/report-column-preferences';
import {
  HIERARCHY_COLUMN_IDS,
  HIERARCHY_SORT,
  withHierarchySorting,
} from '@/features/seed-dispatch/lib/report-hierarchy-sort';
import { reportTableFeatures } from '@/features/seed-dispatch/lib/report-table-features';
import type { ReportDateRangeTableMeta } from '@/lib/report-date-range-meta';
import {
  applyReportDateRange,
  DEFAULT_REPORT_DATE_RANGE,
  type ReportDateBasisOption,
  type ReportDateRangeFilter,
} from '@/lib/report-date-range';

const SEED_DISPATCH_DATE_BASIS_OPTIONS: ReadonlyArray<ReportDateBasisOption> = [
  { value: 'createdAt', label: 'system_entry_date' },
  { value: 'activityDate', label: 'Dispatch date' },
];

function withHiddenHierarchy(visibility: ColumnVisibilityState): ColumnVisibilityState {
  const next = { ...visibility };
  for (const id of HIERARCHY_COLUMN_IDS) {
    next[id] = false;
  }
  return next;
}

export function useSeedDispatchReportTable(data: DispatchReportRow[]) {
  const columns = useMemo(() => createSeedDispatchReportColumns(), []);
  const [sorting, setSorting] = useState<SortingState>(() => [...HIERARCHY_SORT]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>(() =>
    withHiddenHierarchy(getColumnPreferences().columnVisibility),
  );
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>(
    () => getColumnPreferences().columnOrder,
  );
  const [grouping, setGrouping] = useState<GroupingState>([]);
  const [expanded, setExpanded] = useState<ExpandedState>({});
  const [globalFilter, setGlobalFilter] = useState('');
  const [dateRangeFilter, setDateRangeFilter] =
    useState<ReportDateRangeFilter>(DEFAULT_REPORT_DATE_RANGE);

  const filteredData = useMemo(
    () =>
      applyReportDateRange(data, dateRangeFilter, {
        createdAt: (row) => row.dispatch.createdAt,
        activityDate: (row) => row.dispatch.dispatchDate,
      }),
    [data, dateRangeFilter],
  );

  const meta: ReportDateRangeTableMeta = {
    dateRangeFilter,
    setDateRangeFilter,
    dateBasisOptions: SEED_DISPATCH_DATE_BASIS_OPTIONS,
    showBasisSelect: true,
  };

  const onSortingChange: OnChangeFn<SortingState> = (updater) => {
    setSorting((prev) => withHierarchySorting(functionalUpdate(updater, prev)));
  };

  const onColumnVisibilityChange: OnChangeFn<ColumnVisibilityState> = (updater) => {
    setColumnVisibility((prev) => withHiddenHierarchy(functionalUpdate(updater, prev)));
  };

  return useTable({
    features: reportTableFeatures,
    data: filteredData,
    columns,
    getRowId: (row) => row.id,
    defaultColumn: {
      filterFn: 'selectedValues',
    },
    globalFilterFn: 'farmerSearch',
    groupedColumnMode: 'reorder',
    autoResetExpanded: false,
    filterFromLeafRows: true,
    onSortingChange,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange,
    onColumnOrderChange: setColumnOrder,
    onGroupingChange: setGrouping,
    onExpandedChange: setExpanded,
    onGlobalFilterChange: setGlobalFilter as OnChangeFn<string>,
    meta,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      columnOrder,
      grouping,
      expanded,
      globalFilter,
    },
  });
}

export type SeedDispatchReportTable = ReturnType<typeof useSeedDispatchReportTable>;