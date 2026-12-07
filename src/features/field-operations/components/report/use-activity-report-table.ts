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
import type { ReportDateRangeTableMeta } from '@/lib/report-date-range-meta';
import {
  applyReportDateRange,
  DEFAULT_DATE_BASIS_OPTIONS,
  DEFAULT_REPORT_DATE_RANGE,
  type ReportDateAccessors,
  type ReportDateBasisOption,
  type ReportDateRangeFilter,
} from '@/lib/report-date-range';

type RowWithId = { id: string };

export function useActivityReportTable<TData extends RowWithId>({
  data,
  columns,
  preferences,
  dateAccessors,
  dateBasisOptions = DEFAULT_DATE_BASIS_OPTIONS,
  showBasisSelect = true,
}: {
  data: TData[];
  columns: ColumnDef<ActivityReportTableFeatures, TData>[];
  preferences: ActivityReportColumnPreferencesApi;
  dateAccessors: ReportDateAccessors<TData>;
  dateBasisOptions?: ReadonlyArray<ReportDateBasisOption>;
  showBasisSelect?: boolean;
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
  const [dateRangeFilter, setDateRangeFilter] =
    useState<ReportDateRangeFilter>(DEFAULT_REPORT_DATE_RANGE);

  const filteredData = useMemo(
    () => applyReportDateRange(data, dateRangeFilter, dateAccessors),
    [data, dateRangeFilter, dateAccessors],
  );

  const meta: ReportDateRangeTableMeta = {
    dateRangeFilter,
    setDateRangeFilter,
    dateBasisOptions,
    showBasisSelect,
  };

  return useTable({
    features: activityReportTableFeatures,
    data: filteredData,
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

export type ActivityReportTable<TData extends RowWithId = RowWithId> = ReturnType<
  typeof useActivityReportTable<TData>
>;

/**
 * Shared UI/export helpers are invariant over row data. Use this loose table
 * type at those boundaries so module tables can be passed without casts.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyActivityReportTable = ActivityReportTable<any>;