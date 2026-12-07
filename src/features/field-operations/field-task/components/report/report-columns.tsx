import { createColumnHelper } from '@tanstack/react-table';
import {
  ReportFamilyLink,
  ReportFarmerLink,
  ReportFieldLink,
} from '@/features/field-operations/components/report/report-entity-links';
import { FieldTaskStatusBadge } from '@/features/field-operations/field-task/components/data-entries/task-cells';
import { formatFieldTaskStatus } from '@/features/field-operations/field-task/lib/format-field-task';
import type { FieldTask } from '@/features/field-operations/field-task/types';
import { ActivityReportDateCell } from '@/features/field-operations/components/report/activity-report-date-cell';
import { formatActivityReportDateTime } from '@/features/field-operations/lib/report/format-report-date';
import {
  formatAggregatedNumber,
  formatReportDecimal,
  numberValue,
} from '@/features/field-operations/lib/report/report-aggregates';
import type { ActivityReportTableFeatures } from '@/features/field-operations/lib/report/report-table-features';
import { formatUpTo2Decimals } from '@/lib/format-number';

const columnHelper = createColumnHelper<ActivityReportTableFeatures, FieldTask>();

function emptyValue() {
  return <span className="text-muted-foreground">—</span>;
}

export const FIELD_TASK_SUM_COLUMN_IDS = new Set(['progress']);
export const FIELD_TASK_DECIMAL_COLUMN_IDS = new Set(['progress']);
export const FIELD_TASK_DATE_COLUMN_IDS = new Set(['dueDate']);

export function createFieldTaskReportColumns() {
  return columnHelper.columns([
    columnHelper.accessor((row) => row.field.farmer.family?.name ?? '', {
      id: 'family',
      header: 'Family',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Family' },
      cell: ({ row }) => (
        <ReportFamilyLink
          familyId={row.original.field.farmer.family?.id}
          name={row.original.field.farmer.family?.name}
        />
      ),
    }),
    columnHelper.accessor((row) => row.field.farmer.name, {
      id: 'farmer',
      header: 'Farmer',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Farmer' },
      cell: ({ row }) => (
        <ReportFarmerLink
          farmerId={row.original.field.farmer.id}
          name={row.original.field.farmer.name}
        />
      ),
    }),
    columnHelper.accessor((row) => row.field.farmer.station.name, {
      id: 'station',
      header: 'Station',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Station' },
    }),
    columnHelper.accessor((row) => row.field.name, {
      id: 'field',
      header: 'Field',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Field' },
      cell: ({ row }) => (
        <ReportFieldLink
          farmerId={row.original.field.farmer.id}
          fieldId={row.original.field.id}
          name={row.original.field.name}
        />
      ),
    }),
    columnHelper.accessor('name', {
      id: 'task',
      header: 'Task',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Task' },
    }),
    columnHelper.accessor((row) => row.assignedOfficer?.name ?? '', {
      id: 'officer',
      header: 'Assigned officer',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Assigned officer' },
      cell: ({ row }) => row.original.assignedOfficer?.name ?? emptyValue(),
    }),
    columnHelper.accessor('dueDate', {
      header: 'Due date',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'Due date' },
      cell: ({ row }) => <ActivityReportDateCell value={row.original.dueDate} />,
    }),
    columnHelper.accessor('status', {
      header: 'Status',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: {
        filterLabel: 'Status',
        filterValueFormatter: (value) =>
          typeof value === 'string' && value
            ? formatFieldTaskStatus(value as FieldTask['status'])
            : 'Blank',
      },
      cell: ({ row }) => <FieldTaskStatusBadge status={row.original.status} />,
    }),
    columnHelper.accessor((row) => numberValue(row.progress), {
      id: 'progress',
      header: 'Progress',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      aggregationFn: 'sum',
      meta: { filterLabel: 'Progress' },
      cell: ({ row }) => (
        <span className="tabular-nums">{formatUpTo2Decimals(row.original.progress)}%</span>
      ),
      aggregatedCell: ({ getValue }) => (
        <span className="font-semibold tabular-nums">
          {formatAggregatedNumber(getValue(), (amount) => `${formatReportDecimal(amount)}%`)}
        </span>
      ),
    }),
    columnHelper.accessor('createdAt', {
      header: 'system_entry_date',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'system_entry_date' },
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-sm text-muted-foreground">
          {formatActivityReportDateTime(row.original.createdAt) ?? emptyValue()}
        </span>
      ),
    }),
  ]);
}
