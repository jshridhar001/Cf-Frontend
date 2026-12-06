import { createColumnHelper } from '@tanstack/react-table';
import {
  formatStripTestDate,
  formatTuberRecords,
} from '@/features/field-operations/strip-test/lib/format-strip-test';
import type { StripTestTableRow } from '@/features/field-operations/strip-test/types';
import type { MasterTableFeatures } from '@/features/master/lib/master-table-features';
import { formatUpTo2Decimals } from '@/lib/format-number';

const columnHelper = createColumnHelper<MasterTableFeatures, StripTestTableRow>();

function emptyValue() {
  return <span className="text-muted-foreground">—</span>;
}

export const columns = columnHelper.columns([
  columnHelper.accessor((row) => row.group.field.farmer.family?.name ?? '', {
    id: 'family',
    header: 'Family',
    sortFn: 'text',
    cell: ({ row }) => row.original.group.field.farmer.family?.name ?? emptyValue(),
  }),
  columnHelper.accessor((row) => row.group.field.farmer.name, {
    id: 'farmer',
    header: 'Farmer',
    filterFn: 'includesString',
    sortFn: 'text',
  }),
  columnHelper.accessor((row) => row.group.field.farmer.station.name, {
    id: 'station',
    header: 'Station',
    sortFn: 'text',
  }),
  columnHelper.accessor((row) => row.group.field.name, {
    id: 'field',
    header: 'Field',
    sortFn: 'text',
  }),
  columnHelper.accessor((row) => row.group.field.assignedOfficer.name, {
    id: 'officer',
    header: 'Assigned officer',
    sortFn: 'text',
  }),
  columnHelper.accessor((row) => row.group.name, {
    id: 'group',
    header: 'Group',
    sortFn: 'text',
  }),
  columnHelper.accessor((row) => row.strip.startDate, {
    id: 'startDate',
    header: 'Start date',
    sortFn: 'alphanumeric',
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {formatStripTestDate(row.original.strip.startDate) ?? emptyValue()}
      </span>
    ),
  }),
  columnHelper.accessor((row) => row.strip.endDate, {
    id: 'endDate',
    header: 'End date',
    sortFn: 'alphanumeric',
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {formatStripTestDate(row.original.strip.endDate) ?? emptyValue()}
      </span>
    ),
  }),
  columnHelper.accessor((row) => row.strip.stripLength, {
    id: 'length',
    header: 'Length',
    sortFn: 'alphanumeric',
    cell: ({ row }) => (
      <span className="tabular-nums">{formatUpTo2Decimals(row.original.strip.stripLength)}</span>
    ),
  }),
  columnHelper.accessor((row) => row.strip.stripWidth, {
    id: 'width',
    header: 'Width',
    sortFn: 'alphanumeric',
    cell: ({ row }) => (
      <span className="tabular-nums">{formatUpTo2Decimals(row.original.strip.stripWidth)}</span>
    ),
  }),
  columnHelper.accessor((row) => row.strip.numberOfPlants, {
    id: 'plants',
    header: 'Plants',
    sortFn: 'alphanumeric',
    cell: ({ row }) => <span className="tabular-nums">{row.original.strip.numberOfPlants}</span>,
  }),
  columnHelper.accessor((row) => row.strip.stemsPerPlant ?? '', {
    id: 'stems',
    header: 'Stems',
    sortFn: 'alphanumeric',
    cell: ({ row }) => {
      const stems = row.original.strip.stemsPerPlant;
      return stems == null ? (
        emptyValue()
      ) : (
        <span className="tabular-nums">{formatUpTo2Decimals(stems)}</span>
      );
    },
  }),
  columnHelper.accessor((row) => formatTuberRecords(row.strip.tuberRecords) ?? '', {
    id: 'tubers',
    header: 'Tubers',
    sortFn: 'text',
    cell: ({ row }) => formatTuberRecords(row.original.strip.tuberRecords) ?? emptyValue(),
  }),
]);
