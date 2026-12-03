import { createColumnHelper } from '@tanstack/react-table';
import { formatPlantationDate } from '@/features/field-operations/plantation/lib/format-plantation';
import type { Plantation } from '@/features/field-operations/plantation/types';
import type { MasterTableFeatures } from '@/features/master/lib/master-table-features';
import { SeedContractStatusBadge } from '@/features/seed-contract/components/data-entries/contract-cells';

const columnHelper = createColumnHelper<MasterTableFeatures, Plantation>();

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
  columnHelper.accessor((row) => row.variety.name, {
    id: 'variety',
    header: 'Variety',
    sortFn: 'text',
  }),
  columnHelper.accessor((row) => row.size.name, {
    id: 'size',
    header: 'Size',
    sortFn: 'text',
  }),
  columnHelper.accessor('bagCount', {
    id: 'bags',
    header: 'Bags',
    sortFn: 'alphanumeric',
    cell: ({ row }) => <span className="tabular-nums">{row.original.bagCount}</span>,
  }),
  columnHelper.accessor('acresPlanted', {
    id: 'acres',
    header: 'Acres planted',
    sortFn: 'alphanumeric',
    cell: ({ row }) => <span className="tabular-nums">{row.original.acresPlanted}</span>,
  }),
  columnHelper.accessor('startDate', {
    header: 'Start date',
    sortFn: 'alphanumeric',
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {formatPlantationDate(row.original.startDate) ?? emptyValue()}
      </span>
    ),
  }),
  columnHelper.accessor('endDate', {
    header: 'End date',
    sortFn: 'alphanumeric',
    cell: ({ row }) => {
      const endDate = formatPlantationDate(row.original.endDate);
      return endDate ? (
        <span className="text-sm text-muted-foreground">{endDate}</span>
      ) : (
        emptyValue()
      );
    },
  }),
  columnHelper.accessor((row) => row.contract?.status ?? '', {
    id: 'contract',
    header: 'Contract',
    sortFn: 'text',
    cell: ({ row }) =>
      row.original.contract ? (
        <SeedContractStatusBadge status={row.original.contract.status} />
      ) : (
        emptyValue()
      ),
  }),
]);
