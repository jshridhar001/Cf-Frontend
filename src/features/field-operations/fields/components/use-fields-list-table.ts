import {
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnOrderState,
  type ColumnVisibilityState,
  constructFilterFn,
  type ExpandedState,
  type GroupingState,
  type OnChangeFn,
  type SortingState,
  useTable,
} from '@tanstack/react-table';
import { useMemo, useState } from 'react';
import { fieldMatchesQuery } from '@/features/field-operations/fields/lib/format-field';
import { fieldsListColumnPreferences } from '@/features/field-operations/fields/lib/report-column-preferences';
import type { FieldMaster } from '@/features/field-operations/fields/types';
import type { ActivityReportColumnPreferencesApi } from '@/features/field-operations/lib/report/report-column-preferences';
import {
  type ActivityReportTableFeatures,
  activityReportTableFeatures,
} from '@/features/field-operations/lib/report/report-table-features';
import type { ReportDateRangeTableMeta } from '@/lib/report-date-range-meta';
import {
  applyReportDateRange,
  DEFAULT_REPORT_DATE_RANGE,
  type ReportDateBasisOption,
  type ReportDateRangeFilter,
} from '@/lib/report-date-range';

const fieldsSearchFilterFn = constructFilterFn({
  filter: (_dataValue, filterValue, row) => {
    if (typeof filterValue !== 'string') return true;
    return fieldMatchesQuery(row.original as FieldMaster, filterValue);
  },
  autoRemove: (filterValue) => typeof filterValue !== 'string' || filterValue.trim() === '',
});

const FIELDS_DATE_BASIS_OPTIONS: ReadonlyArray<ReportDateBasisOption> = [
  { value: 'createdAt', label: 'system_entry_date' },
];

export function useFieldsListTable({
  data,
  columns,
  preferences = fieldsListColumnPreferences,
}: {
  data: FieldMaster[];
  columns: ColumnDef<ActivityReportTableFeatures, FieldMaster>[];
  preferences?: ActivityReportColumnPreferencesApi;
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
    () =>
      applyReportDateRange(data, dateRangeFilter, {
        createdAt: (row) => row.createdAt,
        activityDate: () => null,
      }),
    [data, dateRangeFilter],
  );

  const meta: ReportDateRangeTableMeta = {
    dateRangeFilter,
    setDateRangeFilter,
    dateBasisOptions: FIELDS_DATE_BASIS_OPTIONS,
    showBasisSelect: false,
  };

  return useTable({
    features: activityReportTableFeatures,
    data: filteredData,
    columns: memoColumns,
    getRowId: (row) => row.id,
    defaultColumn: {
      filterFn: 'selectedValues',
      enableGrouping: false,
    },
    globalFilterFn: fieldsSearchFilterFn,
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

export type FieldsListTable = ReturnType<typeof useFieldsListTable>;