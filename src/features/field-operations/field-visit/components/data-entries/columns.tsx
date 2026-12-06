import { createColumnHelper } from '@tanstack/react-table';
import { formatFieldVisitDate } from '@/features/field-operations/field-visit/lib/format-field-visit';
import type { FieldVisit } from '@/features/field-operations/field-visit/types';
import type { MasterTableFeatures } from '@/features/master/lib/master-table-features';

const columnHelper = createColumnHelper<MasterTableFeatures, FieldVisit>();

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
  columnHelper.accessor('startDate', {
    header: 'Start date',
    sortFn: 'alphanumeric',
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {formatFieldVisitDate(row.original.startDate) ?? emptyValue()}
      </span>
    ),
  }),
  columnHelper.accessor('endDate', {
    header: 'End date',
    sortFn: 'alphanumeric',
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {formatFieldVisitDate(row.original.endDate) ?? emptyValue()}
      </span>
    ),
  }),
  columnHelper.accessor('observations', {
    header: 'Observations',
    enableSorting: false,
    cell: ({ row }) => (
      <span
        className="block max-w-xs truncate text-sm text-muted-foreground"
        title={row.original.observations}
      >
        {row.original.observations || emptyValue()}
      </span>
    ),
  }),
]);
