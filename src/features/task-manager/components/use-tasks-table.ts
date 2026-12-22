import {
  type ColumnFiltersState,
  type ColumnOrderState,
  type ColumnVisibilityState,
  type ExpandedState,
  type GroupingState,
  type OnChangeFn,
  type PaginationState,
  useTable,
} from '@tanstack/react-table';
import { useMemo, useState } from 'react';
import type { FieldTask } from '@/features/field-operations/field-task/types';
import { features } from '@/features/task-manager/components/data-table-features';
import { createTaskColumns } from '@/features/task-manager/components/task-columns';
import { getColumnPreferences } from '@/features/task-manager/lib/column-preferences';
import {
  DEFAULT_TASK_DATE_RANGE,
  TASK_DATE_ACCESSORS,
  TASK_DATE_BASIS_OPTIONS,
} from '@/features/task-manager/lib/task-date-range';
import { TASK_PAGE_SIZE, type TaskListItem } from '@/features/task-manager/lib/task-view';
import { applyReportDateRange, type ReportDateRangeFilter } from '@/lib/report-date-range';
import type { ReportDateRangeTableMeta } from '@/lib/report-date-range-meta';

export function useTasksTable({
  data,
  showOfficer,
  linkFarmers,
  onEdit,
}: {
  data: TaskListItem[];
  showOfficer: boolean;
  linkFarmers: boolean;
  onEdit?: (task: FieldTask) => void;
}) {
  const columns = useMemo(
    () => createTaskColumns({ showOfficer, linkFarmers, onEdit }),
    [showOfficer, linkFarmers, onEdit],
  );
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: TASK_PAGE_SIZE,
  });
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
    useState<ReportDateRangeFilter>(DEFAULT_TASK_DATE_RANGE);

  const filteredData = useMemo(
    () => applyReportDateRange(data, dateRangeFilter, TASK_DATE_ACCESSORS),
    [data, dateRangeFilter],
  );

  const meta: ReportDateRangeTableMeta = {
    dateRangeFilter,
    setDateRangeFilter,
    dateBasisOptions: TASK_DATE_BASIS_OPTIONS,
    showBasisSelect: true,
  };

  return useTable({
    features,
    data: filteredData,
    columns,
    getRowId: (row) => row.task.id,
    defaultColumn: {
      filterFn: 'selectedValues',
    },
    globalFilterFn: 'taskSearch',
    groupedColumnMode: 'reorder',
    paginateExpandedRows: false,
    autoResetPageIndex: false,
    autoResetExpanded: false,
    filterFromLeafRows: true,
    onPaginationChange: setPagination,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnOrderChange: setColumnOrder,
    onGroupingChange: setGrouping,
    onExpandedChange: setExpanded,
    onGlobalFilterChange: setGlobalFilter as OnChangeFn<string>,
    meta,
    state: {
      pagination,
      columnFilters,
      columnVisibility,
      columnOrder,
      grouping,
      expanded,
      globalFilter,
    },
  });
}

export type TasksTable = ReturnType<typeof useTasksTable>;
