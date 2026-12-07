import { createColumnHelper } from '@tanstack/react-table';
import {
  ContractLinks,
  RequisitionDetails,
  SeedContractStatusBadge,
} from '@/features/seed-contract/components/data-entries/contract-cells';
import {
  acresValue,
  bagsValue,
  formatAggregatedNumber,
  formatReportAcres,
  formatReportBags,
} from '@/features/seed-contract/lib/report-aggregates';
import type { SeedContractReportTableFeatures } from '@/features/seed-contract/lib/report-table-features';
import {
  formatContractDate,
  formatContractDateTime,
  formatSeedContractStatus,
} from '@/features/seed-contract/lib/format-seed-contract';
import type { SeedContract } from '@/features/seed-contract/types';

const columnHelper = createColumnHelper<SeedContractReportTableFeatures, SeedContract>();

function emptyValue() {
  return <span className="text-muted-foreground">—</span>;
}

export const SUM_AGGREGATED_COLUMN_IDS = new Set(['acres', 'bags']);

export function createSeedContractReportColumns() {
  return columnHelper.columns([
    columnHelper.accessor((row) => row.farmer.family?.name ?? '', {
      id: 'family',
      header: 'Family',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Family' },
      cell: ({ row }) => row.original.farmer.family?.name ?? emptyValue(),
    }),
    columnHelper.accessor((row) => row.farmer.name, {
      id: 'farmer',
      header: 'Farmer',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Farmer' },
    }),
    columnHelper.accessor((row) => row.farmer.station.name, {
      id: 'station',
      header: 'Station',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Station' },
    }),
    columnHelper.accessor((row) => row.variety.name, {
      id: 'variety',
      header: 'Variety',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Variety' },
    }),
    columnHelper.accessor((row) => acresValue(row.requestedAcres), {
      id: 'acres',
      header: 'Acres',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      aggregationFn: 'sum',
      meta: { filterLabel: 'Acres' },
      cell: ({ row }) =>
        row.original.requestedAcres == null ? (
          emptyValue()
        ) : (
          <span className="tabular-nums">{row.original.requestedAcres}</span>
        ),
      aggregatedCell: ({ getValue }) => (
        <span className="font-semibold tabular-nums">
          {formatAggregatedNumber(getValue(), formatReportAcres)}
        </span>
      ),
    }),
    columnHelper.accessor((row) => bagsValue(row.requestedBags), {
      id: 'bags',
      header: 'Bags',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      aggregationFn: 'sum',
      meta: { filterLabel: 'Bags' },
      cell: ({ row }) =>
        row.original.requestedBags == null ? (
          emptyValue()
        ) : (
          <span className="tabular-nums">{row.original.requestedBags}</span>
        ),
      aggregatedCell: ({ getValue }) => (
        <span className="font-semibold tabular-nums">
          {formatAggregatedNumber(getValue(), formatReportBags)}
        </span>
      ),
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
            ? formatSeedContractStatus(value as SeedContract['status'])
            : 'Blank',
      },
      cell: ({ row }) => <SeedContractStatusBadge status={row.original.status} />,
    }),
    columnHelper.accessor('contractDate', {
      header: 'Contract date',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'Contract date' },
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {formatContractDate(row.original.contractDate) ?? emptyValue()}
        </span>
      ),
    }),
    columnHelper.accessor((row) => row.remarks ?? '', {
      id: 'remarks',
      header: 'Remarks',
      sortFn: 'text',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'Remarks' },
      cell: ({ row }) => row.original.remarks ?? emptyValue(),
    }),
    columnHelper.accessor((row) => row.requisitions.length, {
      id: 'requisitions',
      header: 'Requisitions',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      enableSorting: false,
      meta: { filterLabel: 'Requisitions' },
      cell: ({ row }) => <RequisitionDetails requisitions={row.original.requisitions} />,
    }),
    columnHelper.display({
      id: 'contract',
      header: 'Contract',
      enableSorting: false,
      enableGrouping: false,
      enableColumnFilter: false,
      enableHiding: true,
      meta: { filterLabel: 'Contract' },
      cell: ({ row }) => <ContractLinks contract={row.original} />,
    }),
    columnHelper.accessor((row) => row.createdBy.name, {
      id: 'createdBy',
      header: 'Created by',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Created by' },
    }),
    columnHelper.accessor('createdAt', {
      header: 'system_entry_date',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'system_entry_date' },
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-sm text-muted-foreground">
          {formatContractDateTime(row.original.createdAt) ?? emptyValue()}
        </span>
      ),
    }),
    columnHelper.accessor('updatedAt', {
      header: 'Updated at',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'Updated at' },
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-sm text-muted-foreground">
          {formatContractDateTime(row.original.updatedAt) ?? emptyValue()}
        </span>
      ),
    }),
  ]);
}
