import { createColumnHelper } from '@tanstack/react-table';
import { formatRougingDate } from '@/features/field-operations/rouging/lib/format-rouging';
import type { Rouging } from '@/features/field-operations/rouging/types';
import type { MasterTableFeatures } from '@/features/master/lib/master-table-features';
import { formatUpTo2Decimals } from '@/lib/format-number';

const columnHelper = createColumnHelper<MasterTableFeatures, Rouging>();

function emptyValue() {
  return <span className="text-muted-foreground">—</span>;
}

function countCell(value: string | null) {
  return value ? (
    <span className="tabular-nums">{formatUpTo2Decimals(value)}</span>
  ) : (
    emptyValue()
  );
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
  columnHelper.accessor((row) => row.field.acres, {
    id: 'acres',
    header: 'Acres',
    sortFn: 'alphanumeric',
    cell: ({ row }) => (
      <span className="tabular-nums">{formatUpTo2Decimals(row.original.field.acres)}</span>
    ),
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
        {formatRougingDate(row.original.startDate) ?? emptyValue()}
      </span>
    ),
  }),
  columnHelper.accessor('endDate', {
    header: 'End date',
    sortFn: 'alphanumeric',
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {formatRougingDate(row.original.endDate) ?? emptyValue()}
      </span>
    ),
  }),
  columnHelper.accessor((row) => row.virusInfectedPlantsRemoved ?? '', {
    id: 'virus',
    header: 'Virus infected removed',
    sortFn: 'alphanumeric',
    cell: ({ row }) => countCell(row.original.virusInfectedPlantsRemoved),
  }),
  columnHelper.accessor((row) => row.offVarietyTypeRemoval ?? '', {
    id: 'offVariety',
    header: 'Off-variety removed',
    sortFn: 'alphanumeric',
    cell: ({ row }) => countCell(row.original.offVarietyTypeRemoval),
  }),
]);
