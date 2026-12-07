import {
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
import { createTransferStockReportColumns } from '@/features/transfer-stock/components/report/report-columns';
import { getColumnPreferences } from '@/features/transfer-stock/lib/report-column-preferences';
import { reportTableFeatures } from '@/features/transfer-stock/lib/report-table-features';
import type { TransferReportRow } from '@/features/transfer-stock/lib/transfer-report-rows';
import type { ReportDateRangeTableMeta } from '@/lib/report-date-range-meta';
import {
  applyReportDateRange,
  DEFAULT_REPORT_DATE_RANGE,
  type ReportDateBasisOption,
  type ReportDateRangeFilter,
} from '@/lib/report-date-range';

const TRANSFER_STOCK_DATE_BASIS_OPTIONS: ReadonlyArray<ReportDateBasisOption> = [
  { value: 'createdAt', label: 'system_entry_date' },
  { value: 'activityDate', label: 'Transfer date' },
];

export function useTransferStockReportTable(data: TransferReportRow[]) {
  const columns = useMemo(() => createTransferStockReportColumns(), []);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>(
    () => getColumnPreferences().columnVisibility,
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
        createdAt: (row) => row.createdAt,
        activityDate: (row) => row.transferDate,
      }),
    [data, dateRangeFilter],
  );

  const meta: ReportDateRangeTableMeta = {
    dateRangeFilter,
    setDateRangeFilter,
    dateBasisOptions: TRANSFER_STOCK_DATE_BASIS_OPTIONS,
    showBasisSelect: true,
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

export type TransferStockReportTable = ReturnType<typeof useTransferStockReportTable>;
