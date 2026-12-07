import { createColumnHelper } from '@tanstack/react-table';
import { formatContractDate, formatSeedContractStatus } from '@/features/seed-contract/lib/format-seed-contract';
import type { SeedContractStatus } from '@/features/seed-contract/types';
import {
  RequestStatusBadge,
  RequisitionRemarks,
} from '@/features/seed-requisition/components/data-entries/requisition-cells';
import {
  type ContractRequestRow,
  NOT_REQUESTED_STATUS,
  requestRowStatus,
} from '@/features/seed-requisition/lib/contract-request-rows';
import { formatRequisitionDecision } from '@/features/seed-requisition/lib/format-seed-requisition';
import {
  acresValue,
  bagsValue,
  formatAggregatedNumber,
  formatReportAcres,
  formatReportBags,
} from '@/features/seed-requisition/lib/report-aggregates';
import type { SeedRequisitionReportTableFeatures } from '@/features/seed-requisition/lib/report-table-features';
import type { ContractRemainder } from '@/features/seed-requisition/lib/requisition-quantity';

const columnHelper = createColumnHelper<SeedRequisitionReportTableFeatures, ContractRequestRow>();

function emptyValue() {
  return <span className="text-muted-foreground">—</span>;
}

function dateCell(value: string | null | undefined) {
  const formatted = formatContractDate(value ?? null);
  return formatted ? (
    <span className="text-sm text-muted-foreground">{formatted}</span>
  ) : (
    emptyValue()
  );
}

function formatRequestStatusLabel(value: unknown) {
  if (typeof value !== 'string' || !value) return 'Blank';
  if (value === NOT_REQUESTED_STATUS) return 'Not requested';
  return formatSeedContractStatus(value as SeedContractStatus);
}

export const SUM_AGGREGATED_COLUMN_IDS = new Set(['bags', 'acres']);

export function createSeedRequisitionReportColumns(remainders: Map<string, ContractRemainder>) {
  return columnHelper.columns([
    columnHelper.accessor((row) => row.contract.farmer.family?.name ?? '', {
      id: 'family',
      header: 'Family',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Family' },
      cell: ({ row }) => row.original.contract.farmer.family?.name ?? emptyValue(),
    }),
    columnHelper.accessor((row) => row.contract.farmer.name, {
      id: 'farmer',
      header: 'Farmer',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Farmer' },
    }),
    columnHelper.accessor((row) => row.contract.farmer.station.name, {
      id: 'station',
      header: 'Station',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Station' },
    }),
    columnHelper.accessor((row) => row.contract.variety.name, {
      id: 'variety',
      header: 'Variety',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Variety' },
    }),
    columnHelper.accessor((row) => bagsValue(row.contract.requestedBags), {
      id: 'contractBags',
      header: 'Contract bags',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'Contract bags' },
      cell: ({ row }) =>
        row.original.contract.requestedBags == null ? (
          emptyValue()
        ) : (
          <span className="tabular-nums">{row.original.contract.requestedBags}</span>
        ),
    }),
    columnHelper.accessor((row) => acresValue(row.contract.requestedAcres), {
      id: 'contractAcres',
      header: 'Contract acres qty',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'Contract acres qty' },
      cell: ({ row }) =>
        row.original.contract.requestedAcres == null ? (
          emptyValue()
        ) : (
          <span className="tabular-nums">{row.original.contract.requestedAcres}</span>
        ),
    }),
    columnHelper.accessor((row) => bagsValue(row.requisition?.bags), {
      id: 'bags',
      header: 'Requested bags',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      aggregationFn: 'sum',
      meta: { filterLabel: 'Requested bags' },
      cell: ({ row }) =>
        row.original.requisition?.bags == null ? (
          emptyValue()
        ) : (
          <span className="tabular-nums">{row.original.requisition.bags}</span>
        ),
      aggregatedCell: ({ getValue }) => (
        <span className="font-semibold tabular-nums">
          {formatAggregatedNumber(getValue(), formatReportBags)}
        </span>
      ),
    }),
    columnHelper.accessor((row) => acresValue(row.requisition?.acres), {
      id: 'acres',
      header: 'Requested acres',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      aggregationFn: 'sum',
      meta: { filterLabel: 'Requested acres' },
      cell: ({ row }) =>
        row.original.requisition?.acres == null ? (
          emptyValue()
        ) : (
          <span className="tabular-nums">{row.original.requisition.acres}</span>
        ),
      aggregatedCell: ({ getValue }) => (
        <span className="font-semibold tabular-nums">
          {formatAggregatedNumber(getValue(), formatReportAcres)}
        </span>
      ),
    }),
    columnHelper.accessor((row) => row.requisition?.deliveryDate ?? '', {
      id: 'deliveryDate',
      header: 'Requested delivery date',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'Requested delivery date' },
      cell: ({ row }) => dateCell(row.original.requisition?.deliveryDate),
    }),
    columnHelper.accessor((row) => row.requisition?.createdAt ?? '', {
      id: 'createdAt',
      header: 'system_entry_date',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'system_entry_date' },
      cell: ({ row }) => dateCell(row.original.requisition?.createdAt),
    }),
    columnHelper.accessor((row) => row.requisition?.createdBy?.name ?? '', {
      id: 'createdBy',
      header: 'Created by',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Created by' },
      cell: ({ row }) => row.original.requisition?.createdBy?.name ?? emptyValue(),
    }),
    columnHelper.accessor((row) => bagsValue(remainders.get(row.contract.id)?.bags), {
      id: 'remainingBags',
      header: 'Remaining bags',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'Remaining bags' },
      cell: ({ row }) => {
        const bags = remainders.get(row.original.contract.id)?.bags;
        return bags == null ? emptyValue() : <span className="tabular-nums">{bags}</span>;
      },
    }),
    columnHelper.accessor((row) => acresValue(remainders.get(row.contract.id)?.acres), {
      id: 'remainingAcres',
      header: 'Remaining acres',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'Remaining acres' },
      cell: ({ row }) => {
        const acres = remainders.get(row.original.contract.id)?.acres;
        return acres == null ? emptyValue() : <span className="tabular-nums">{acres}</span>;
      },
    }),
    columnHelper.accessor((row) => requestRowStatus(row), {
      id: 'status',
      header: 'Status',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: {
        filterLabel: 'Status',
        filterValueFormatter: formatRequestStatusLabel,
      },
      cell: ({ row }) => <RequestStatusBadge status={requestRowStatus(row.original)} />,
    }),
    columnHelper.accessor(
      (row) => row.requisition?.approvedAt ?? row.requisition?.rejectedAt ?? '',
      {
        id: 'decision',
        header: 'Decision',
        sortFn: 'alphanumeric',
        enableGrouping: false,
        enableColumnFilter: false,
        meta: { filterLabel: 'Decision' },
        cell: ({ row }) => {
          const { requisition } = row.original;
          const decision = requisition ? formatRequisitionDecision(requisition) : null;
          return decision ? (
            <span className="text-sm text-muted-foreground">{decision}</span>
          ) : (
            emptyValue()
          );
        },
      },
    ),
    columnHelper.display({
      id: 'remarks',
      header: 'Remarks',
      enableSorting: false,
      enableGrouping: false,
      enableColumnFilter: false,
      enableHiding: true,
      meta: { filterLabel: 'Remarks' },
      cell: ({ row }) => (
        <RequisitionRemarks
          contractRemarks={row.original.contract.remarks}
          rejectionRemarks={row.original.requisition?.rejectionRemarks ?? null}
        />
      ),
    }),
  ]);
}
