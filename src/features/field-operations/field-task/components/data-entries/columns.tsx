import { createColumnHelper } from '@tanstack/react-table';
import { formatFieldTaskDate } from '@/features/field-operations/field-task/lib/format-field-task';
import type { FieldTask } from '@/features/field-operations/field-task/types';
import type { MasterTableFeatures } from '@/features/master/lib/master-table-features';
import { formatUpTo2Decimals } from '@/lib/format-number';
import { FieldTaskStatusBadge } from './task-cells';

const columnHelper = createColumnHelper<MasterTableFeatures, FieldTask>();

function emptyValue() {
  return <span className="text-muted-foreground">—</span>;
}

export const columns = columnHelper.columns([
  columnHelper.accessor((row) => row.field.farmer.family?.name ?? '', {
    id: 'family',
    header: 'Family',
    sortFn: 'text',
    cell: ({ row }) => row.original.field.farmer.family?.name ?? emptyValue(),
  }),
  columnHelper.accessor((row) => row.field.farmer.name, {
    id: 'farmer',
    header: 'Farmer',
    filterFn: 'includesString',
    sortFn: 'text',
  }),
  columnHelper.accessor((row) => row.field.farmer.station.name, {
    id: 'station',
    header: 'Station',
    sortFn: 'text',
  }),
  columnHelper.accessor((row) => row.field.name, {
    id: 'field',
    header: 'Field',
    sortFn: 'text',
  }),
  columnHelper.accessor('name', {
    id: 'task',
    header: 'Task',
    sortFn: 'text',
  }),
  columnHelper.accessor((row) => row.assignedOfficer?.name ?? '', {
    id: 'officer',
    header: 'Assigned officer',
    sortFn: 'text',
    cell: ({ row }) => row.original.assignedOfficer?.name ?? emptyValue(),
  }),
  columnHelper.accessor('dueDate', {
    header: 'Due date',
    sortFn: 'alphanumeric',
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {formatFieldTaskDate(row.original.dueDate) ?? emptyValue()}
      </span>
    ),
  }),
  columnHelper.accessor('status', {
    header: 'Status',
    sortFn: 'text',
    cell: ({ row }) => <FieldTaskStatusBadge status={row.original.status} />,
  }),
  columnHelper.accessor('progress', {
    header: 'Progress',
    sortFn: 'alphanumeric',
    cell: ({ row }) => (
      <span className="tabular-nums">{formatUpTo2Decimals(row.original.progress)}%</span>
    ),
  }),
]);
