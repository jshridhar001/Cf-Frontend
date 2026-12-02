import { createColumnHelper } from '@tanstack/react-table';
import type { MasterTableFeatures } from '@/features/master/lib/master-table-features';
import {
  ContractLinks,
  RequisitionDetails,
  SeedContractStatusBadge,
} from '@/features/seed-contract/components/data-entries/contract-cells';
import { formatContractDate } from '@/features/seed-contract/lib/format-seed-contract';
import type { SeedContract } from '@/features/seed-contract/types';

const columnHelper = createColumnHelper<MasterTableFeatures, SeedContract>();

function emptyValue() {
  return <span className="text-muted-foreground">—</span>;
}

export const columns = columnHelper.columns([
  columnHelper.accessor((row) => row.farmer.family?.name ?? '', {
    id: 'family',
    header: 'Family',
    sortFn: 'text',
    cell: ({ row }) => row.original.farmer.family?.name ?? emptyValue(),
  }),
  columnHelper.accessor((row) => row.farmer.name, {
    id: 'farmer',
    header: 'Farmer',
    filterFn: 'includesString',
    sortFn: 'text',
  }),
  columnHelper.accessor((row) => row.farmer.station.name, {
    id: 'station',
    header: 'Station',
    sortFn: 'text',
  }),
  columnHelper.accessor((row) => row.variety.name, {
    id: 'variety',
    header: 'Variety',
    sortFn: 'text',
  }),
  columnHelper.accessor((row) => row.requestedAcres ?? '', {
    id: 'acres',
    header: 'Acres',
    sortFn: 'alphanumeric',
    cell: ({ row }) => (
      <span className="tabular-nums">{row.original.requestedAcres ?? emptyValue()}</span>
    ),
  }),
  columnHelper.accessor((row) => row.requestedBags ?? '', {
    id: 'bags',
    header: 'Bags',
    sortFn: 'alphanumeric',
    cell: ({ row }) => (
      <span className="tabular-nums">{row.original.requestedBags ?? emptyValue()}</span>
    ),
  }),
  columnHelper.accessor('status', {
    header: 'Status',
    sortFn: 'text',
    cell: ({ row }) => <SeedContractStatusBadge status={row.original.status} />,
  }),
  columnHelper.accessor('contractDate', {
    header: 'Contract date',
    sortFn: 'alphanumeric',
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {formatContractDate(row.original.contractDate) ?? emptyValue()}
      </span>
    ),
  }),
  columnHelper.accessor((row) => row.requisitions.length, {
    id: 'requisitions',
    header: 'Requisitions',
    sortFn: 'alphanumeric',
    cell: ({ row }) => <RequisitionDetails requisitions={row.original.requisitions} />,
  }),
  columnHelper.display({
    id: 'contract',
    header: 'Contract',
    cell: ({ row }) => <ContractLinks contract={row.original} />,
    enableSorting: false,
  }),
]);
