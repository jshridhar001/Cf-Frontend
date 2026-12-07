import {
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnOrderState,
  type ColumnVisibilityState,
  type ExpandedState,
  type GroupingState,
  type OnChangeFn,
  type SortingState,
  useTable,
} from '@tanstack/react-table';
import { useMemo, useState } from 'react';
import type { ActivityReportColumnPreferencesApi } from '@/features/field-operations/lib/report/report-column-preferences';
import {
  activityReportTableFeatures,
  type ActivityReportTableFeatures,
} from '@/features/field-operations/lib/report/report-table-features';

type RowWithId = { id: string };

export function useActivityReportTable<TData extends RowWithId>({
  data,
  columns,
  preferences,
}: {
  data: TData[];
  columns: ColumnDef<ActivityReportTableFeatures, TData>[];
  preferences: ActivityReportColumnPreferencesApi;
}) {
  const memoColumns = useMemo(() => columns, [columns]);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>(
    () => preferences.getColumnPreferences().columnVisibility,
  );
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>(
    () => preferences.getColumnPreferences().columnOrder,
  );
  const [grouping, setGrouping] = useState<GroupingState>([]);
  const [expanded, setExpanded] = useState<ExpandedState>({});
  const [globalFilter, setGlobalFilter] = useState('');

  return useTable({
    features: activityReportTableFeatures,
    data,
    columns: memoColumns,
    getRowId: (row) => row.id,
    defaultColumn: {
      filterFn: 'selectedValues',
    },
    globalFilterFn: 'farmerSearch',
    groupedColumnMode: 'reorder',
    autoResetExpanded: false,
    filterFromLeafRows: true,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnOrderChange: setColumnOrder,
    onGroupingChange: setGrouping,
    onExpandedChange: setExpanded,
    onGlobalFilterChange: setGlobalFilter as OnChangeFn<string>,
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

export type ActivityReportTable<TData extends RowWithId = RowWithId> = ReturnType<
  typeof useActivityReportTable<TData>
>;

/**
 * Shared UI/export helpers are invariant over row data. Use this loose table
 * type at those boundaries so module tables can be passed without casts.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyActivityReportTable = ActivityReportTable<any>;
