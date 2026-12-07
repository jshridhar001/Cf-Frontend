import { constructAggregationFn, createColumnHelper } from '@tanstack/react-table';
import { formatContractDate } from '@/features/seed-contract/lib/format-seed-contract';
import {
  LotFarmer,
  LotQuantity,
  LotText,
  lotBagQuantity,
  lotColdStorage,
  lotContractAcres,
  lotContractBags,
  lotGeneration,
  lotRequestedAcres,
  lotRequestedBags,
  lotSize,
  lotStation,
  lotVariety,
  SeedDispatchStatusBadge,
  SeedDispatchStopStatusBadge,
} from '@/features/seed-dispatch/components/data-entries/dispatch-cells';
import {
  type DispatchReportRow,
  dispatchStopKey,
} from '@/features/seed-dispatch/lib/dispatch-report-rows';
import {
  formatDispatchStatus,
  formatDispatchStopStatus,
} from '@/features/seed-dispatch/lib/format-seed-dispatch';
import {
  acresValue,
  aggregateUniqueStopAcres,
  aggregateUniqueStopBags,
  bagsValue,
  formatAggregatedNumber,
  formatReportAcres,
  formatReportBags,
} from '@/features/seed-dispatch/lib/report-aggregates';
import type { SeedDispatchReportTableFeatures } from '@/features/seed-dispatch/lib/report-table-features';
import type { SeedDispatchStatus, SeedDispatchStopStatus } from '@/features/seed-dispatch/types';

const columnHelper = createColumnHelper<SeedDispatchReportTableFeatures, DispatchReportRow>();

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

function formatDispatchStatusLabel(value: unknown) {
  if (typeof value !== 'string' || !value) return 'Blank';
  return formatDispatchStatus(value as SeedDispatchStatus);
}

function formatStopStatusLabel(value: unknown) {
  if (typeof value !== 'string' || !value) return 'Blank';
  return formatDispatchStopStatus(value as SeedDispatchStopStatus);
}

export const SUM_AGGREGATED_COLUMN_IDS = new Set([
  'contractBags',
  'contractAcres',
  'requestedBags',
  'requestedAcres',
  'dispatchedQuantity',
]);

export const QUANTITY_COLUMN_IDS = new Set([
  'contractBags',
  'contractAcres',
  'requestedBags',
  'requestedAcres',
  'dispatchedQuantity',
  'netWeight',
]);

export function createSeedDispatchReportColumns() {
  return columnHelper.columns([
    columnHelper.accessor((row) => row.dispatch.dispatchDate ?? '', {
      id: 'dispatchDate',
      header: 'Dispatch date',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'Dispatch date', spanLevel: 'dispatch' },
      cell: ({ row }) => dateCell(row.original.dispatch.dispatchDate),
    }),
    columnHelper.accessor((row) => row.dispatch.toLocation, {
      id: 'toLocation',
      header: 'To location',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'To location', spanLevel: 'dispatch' },
    }),
    columnHelper.accessor((row) => row.dispatch.status, {
      id: 'status',
      header: 'Status',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: {
        filterLabel: 'Status',
        filterValueFormatter: formatDispatchStatusLabel,
        spanLevel: 'dispatch',
      },
      cell: ({ row }) => <SeedDispatchStatusBadge status={row.original.dispatch.status} />,
    }),
    columnHelper.accessor((row) => row.dispatch.truckNumber, {
      id: 'truckNumber',
      header: 'Truck number',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Truck number', spanLevel: 'dispatch' },
    }),
    columnHelper.accessor((row) => row.dispatch.driverMobile ?? '', {
      id: 'driverMobile',
      header: 'Driver mobile',
      sortFn: 'text',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'Driver mobile', spanLevel: 'dispatch' },
      cell: ({ row }) =>
        row.original.dispatch.driverMobile ? (
          <span>{row.original.dispatch.driverMobile}</span>
        ) : (
          emptyValue()
        ),
    }),
    columnHelper.accessor((row) => row.dispatch.manualGatePassNumber ?? '', {
      id: 'manualGatePassNumber',
      header: 'Gate pass',
      sortFn: 'text',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'Gate pass', spanLevel: 'dispatch' },
      cell: ({ row }) =>
        row.original.dispatch.manualGatePassNumber ? (
          <span>{row.original.dispatch.manualGatePassNumber}</span>
        ) : (
          emptyValue()
        ),
    }),
    columnHelper.accessor((row) => row.dispatch.netWeight ?? '', {
      id: 'netWeight',
      header: 'Net weight',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'Net weight', spanLevel: 'dispatch' },
      cell: ({ row }) =>
        row.original.dispatch.netWeight ? (
          <span className="tabular-nums">{row.original.dispatch.netWeight}</span>
        ) : (
          emptyValue()
        ),
    }),
    columnHelper.accessor((row) => row.dispatch.remarks ?? '', {
      id: 'remarks',
      header: 'Remarks',
      sortFn: 'text',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'Remarks', spanLevel: 'dispatch' },
      cell: ({ row }) =>
        row.original.dispatch.remarks ? (
          <span className="whitespace-normal">{row.original.dispatch.remarks}</span>
        ) : (
          emptyValue()
        ),
    }),
    columnHelper.accessor((row) => row.stop?.contract.farmer.family?.name ?? '', {
      id: 'family',
      header: 'Family',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Family', spanLevel: 'stop' },
      cell: ({ row }) => row.original.stop?.contract.farmer.family?.name ?? emptyValue(),
    }),
    columnHelper.accessor((row) => row.stop?.contract.farmer.name ?? '', {
      id: 'farmer',
      header: 'Farmer',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Farmer', spanLevel: 'stop' },
      cell: ({ row }) => <LotFarmer stop={row.original.stop} />,
    }),
    columnHelper.accessor((row) => row.stop?.status ?? '', {
      id: 'stopStatus',
      header: 'Lot status',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: {
        filterLabel: 'Lot status',
        filterValueFormatter: formatStopStatusLabel,
        spanLevel: 'stop',
      },
      cell: ({ row }) =>
        row.original.stop ? (
          <SeedDispatchStopStatusBadge status={row.original.stop.status} />
        ) : (
          emptyValue()
        ),
    }),
    columnHelper.accessor((row) => lotStation(row.stop) ?? '', {
      id: 'station',
      header: 'Station',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Station', spanLevel: 'stop' },
      cell: ({ row }) => <LotText value={lotStation(row.original.stop)} />,
    }),
    columnHelper.accessor((row) => bagsValue(row.stop?.contract.requestedBags), {
      id: 'contractBags',
      header: 'Contract bags',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      aggregationFn: constructAggregationFn({
        aggregate: ({ rows }) =>
          aggregateUniqueStopBags(rows, (row) => row.stop?.contract.requestedBags),
      }),
      meta: { filterLabel: 'Contract bags', spanLevel: 'stop' },
      cell: ({ row }) => <LotQuantity value={lotContractBags(row.original.stop)} />,
      aggregatedCell: ({ getValue }) => (
        <span className="font-semibold tabular-nums">
          {formatAggregatedNumber(getValue(), formatReportBags)}
        </span>
      ),
    }),
    columnHelper.accessor((row) => acresValue(row.stop?.contract.requestedAcres), {
      id: 'contractAcres',
      header: 'Contract acres qty',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      aggregationFn: constructAggregationFn({
        aggregate: ({ rows }) =>
          aggregateUniqueStopAcres(rows, (row) => row.stop?.contract.requestedAcres),
      }),
      meta: { filterLabel: 'Contract acres qty', spanLevel: 'stop' },
      cell: ({ row }) => <LotQuantity value={lotContractAcres(row.original.stop)} />,
      aggregatedCell: ({ getValue }) => (
        <span className="font-semibold tabular-nums">
          {formatAggregatedNumber(getValue(), formatReportAcres)}
        </span>
      ),
    }),
    columnHelper.accessor((row) => bagsValue(row.stop?.requisition?.bags), {
      id: 'requestedBags',
      header: 'Requested bags',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      aggregationFn: constructAggregationFn({
        aggregate: ({ rows }) =>
          aggregateUniqueStopBags(rows, (row) => row.stop?.requisition?.bags),
      }),
      meta: { filterLabel: 'Requested bags', spanLevel: 'stop' },
      cell: ({ row }) => <LotQuantity value={lotRequestedBags(row.original.stop)} />,
      aggregatedCell: ({ getValue }) => (
        <span className="font-semibold tabular-nums">
          {formatAggregatedNumber(getValue(), formatReportBags)}
        </span>
      ),
    }),
    columnHelper.accessor((row) => acresValue(row.stop?.requisition?.acres), {
      id: 'requestedAcres',
      header: 'Requested acres',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      aggregationFn: constructAggregationFn({
        aggregate: ({ rows }) =>
          aggregateUniqueStopAcres(rows, (row) => row.stop?.requisition?.acres),
      }),
      meta: { filterLabel: 'Requested acres', spanLevel: 'stop' },
      cell: ({ row }) => <LotQuantity value={lotRequestedAcres(row.original.stop)} />,
      aggregatedCell: ({ getValue }) => (
        <span className="font-semibold tabular-nums">
          {formatAggregatedNumber(getValue(), formatReportAcres)}
        </span>
      ),
    }),
    columnHelper.accessor((row) => lotVariety(row.stop) ?? '', {
      id: 'variety',
      header: 'Variety dispatched',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Variety dispatched', spanLevel: 'stop' },
      cell: ({ row }) => <LotText value={lotVariety(row.original.stop)} />,
    }),
    columnHelper.accessor((row) => lotSize(row.line) ?? '', {
      id: 'dispatchedSize',
      header: 'Seed size',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Seed size', spanLevel: 'line' },
      cell: ({ row }) => <LotText value={lotSize(row.original.line)} />,
    }),
    columnHelper.accessor((row) => lotGeneration(row.line) ?? '', {
      id: 'dispatchedGeneration',
      header: 'Generation',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Generation', spanLevel: 'line' },
      cell: ({ row }) => <LotText value={lotGeneration(row.original.line)} />,
    }),
    columnHelper.accessor((row) => bagsValue(row.line?.bagQuantity), {
      id: 'dispatchedQuantity',
      header: 'Quantity',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      aggregationFn: 'sum',
      meta: { filterLabel: 'Quantity', spanLevel: 'line' },
      cell: ({ row }) => <LotQuantity value={lotBagQuantity(row.original.line)} />,
      aggregatedCell: ({ getValue }) => (
        <span className="font-semibold tabular-nums">
          {formatAggregatedNumber(getValue(), formatReportBags)}
        </span>
      ),
    }),
    columnHelper.accessor((row) => lotColdStorage(row.line) ?? '', {
      id: 'fromColdStorage',
      header: 'from_cold_storage',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'from_cold_storage', spanLevel: 'line' },
      cell: ({ row }) => <LotText value={lotColdStorage(row.original.line)} />,
    }),
    columnHelper.accessor((row) => row.dispatch.createdAt, {
      id: 'createdAt',
      header: 'system_entry_date',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'system_entry_date', spanLevel: 'dispatch' },
      cell: ({ row }) => dateCell(row.original.dispatch.createdAt),
    }),
    columnHelper.accessor((row) => row.dispatch.createdBy?.name ?? '', {
      id: 'createdBy',
      header: 'Created by',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Created by', spanLevel: 'dispatch' },
      cell: ({ row }) => row.original.dispatch.createdBy?.name ?? emptyValue(),
    }),
    columnHelper.accessor((row) => row.dispatch.id, {
      id: '_dispatchId',
      header: '_dispatchId',
      sortFn: 'text',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: '_dispatchId', spanLevel: 'line', hierarchySort: true },
      cell: () => null,
    }),
    columnHelper.accessor((row) => dispatchStopKey(row), {
      id: '_stopId',
      header: '_stopId',
      sortFn: 'text',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: '_stopId', spanLevel: 'line', hierarchySort: true },
      cell: () => null,
    }),
    columnHelper.accessor((row) => row.lineIndex, {
      id: '_lineIndex',
      header: '_lineIndex',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: '_lineIndex', spanLevel: 'line', hierarchySort: true },
      cell: () => null,
    }),
  ]);
}
