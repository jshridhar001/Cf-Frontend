import { createColumnHelper } from '@tanstack/react-table';
import { formatIrrigationDate } from '@/features/field-operations/irrigation/lib/format-irrigation';
import type { Irrigation } from '@/features/field-operations/irrigation/types';
import type { MasterTableFeatures } from '@/features/master/lib/master-table-features';

const columnHelper = createColumnHelper<MasterTableFeatures, Irrigation>();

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
  columnHelper.accessor((row) => row.field.assignedOfficer.name, {
    id: 'officer',
    header: 'Assigned officer',
    sortFn: 'text',
  }),
  columnHelper.accessor('cycleNumber', {
    id: 'cycle',
    header: 'Cycle',
    sortFn: 'alphanumeric',
    cell: ({ row }) => <span className="tabular-nums">{row.original.cycleNumber}</span>,
  }),
  columnHelper.accessor('startDate', {
    header: 'Start date',
    sortFn: 'alphanumeric',
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {formatIrrigationDate(row.original.startDate) ?? emptyValue()}
      </span>
    ),
  }),
  columnHelper.accessor('endDate', {
    header: 'End date',
    sortFn: 'alphanumeric',
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {formatIrrigationDate(row.original.endDate) ?? emptyValue()}
      </span>
    ),
  }),
]);
