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
import { createSeedRequisitionReportColumns } from '@/features/seed-requisition/components/report/report-columns';
import type { ContractRequestRow } from '@/features/seed-requisition/lib/contract-request-rows';
import { getColumnPreferences } from '@/features/seed-requisition/lib/report-column-preferences';
import { reportTableFeatures } from '@/features/seed-requisition/lib/report-table-features';
import type { ContractRemainder } from '@/features/seed-requisition/lib/requisition-quantity';
import type { ReportDateRangeTableMeta } from '@/lib/report-date-range-meta';
import {
  applyReportDateRange,
  DEFAULT_REPORT_DATE_RANGE,
  type ReportDateBasisOption,
  type ReportDateRangeFilter,
} from '@/lib/report-date-range';

const SEED_REQUISITION_DATE_BASIS_OPTIONS: ReadonlyArray<ReportDateBasisOption> = [
  { value: 'createdAt', label: 'system_entry_date' },
  { value: 'activityDate', label: 'Requested delivery date' },
];

export function useSeedRequisitionReportTable(
  data: ContractRequestRow[],
  remainders: Map<string, ContractRemainder>,
) {
  const columns = useMemo(() => createSeedRequisitionReportColumns(remainders), [remainders]);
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
        createdAt: (row) => row.requisition?.createdAt,
        activityDate: (row) => row.requisition?.deliveryDate,
      }),
    [data, dateRangeFilter],
  );

  const meta: ReportDateRangeTableMeta = {
    dateRangeFilter,
    setDateRangeFilter,
    dateBasisOptions: SEED_REQUISITION_DATE_BASIS_OPTIONS,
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

export type SeedRequisitionReportTable = ReturnType<typeof useSeedRequisitionReportTable>;