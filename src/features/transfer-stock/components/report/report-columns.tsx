import { createColumnHelper } from '@tanstack/react-table';
import { TransferStatusBadge } from '@/features/transfer-stock/components/transfer-status-badge';
import {
  bagsValue,
  formatAggregatedNumber,
  formatReportBags,
} from '@/features/transfer-stock/lib/report-aggregates';
import type { TransferStockReportTableFeatures } from '@/features/transfer-stock/lib/report-table-features';
import type { TransferReportRow } from '@/features/transfer-stock/lib/transfer-report-rows';
import {
  formatStockTransferStatus,
  formatTransferDate,
} from '@/features/transfer-stock/types';
import { formatSeedSize } from '@/lib/format-seed-size';

const columnHelper = createColumnHelper<TransferStockReportTableFeatures, TransferReportRow>();

function emptyValue() {
  return <span className="text-muted-foreground">—</span>;
}

export const SUM_AGGREGATED_COLUMN_IDS = new Set(['bags']);

export function createTransferStockReportColumns() {
  return columnHelper.columns([
    columnHelper.accessor((row) => row.transferDate ?? row.createdAt, {
      id: 'transferDate',
      header: 'Transfer date',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'Transfer date' },
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {formatTransferDate(row.original.transferDate ?? row.original.createdAt)}
        </span>
      ),
    }),
    columnHelper.accessor('fromFarmerName', {
      id: 'fromFarmer',
      header: 'From',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'From farmer' },
    }),
    columnHelper.accessor('toFarmerName', {
      id: 'toFarmer',
      header: 'To',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'To farmer' },
    }),
    columnHelper.accessor('toLocation', {
      id: 'toLocation',
      header: 'Destination',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Destination' },
    }),
    columnHelper.accessor('truckNumber', {
      id: 'truckNumber',
      header: 'Truck',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Truck' },
      cell: ({ row }) => (
        <span className="uppercase">{row.original.truckNumber?.trim() || '—'}</span>
      ),
    }),
    columnHelper.accessor('status', {
      id: 'status',
      header: 'Status',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: {
        filterLabel: 'Status',
        filterValueFormatter: (value) =>
          typeof value === 'string' && value ? formatStockTransferStatus(value) : 'Blank',
      },
      cell: ({ row }) => <TransferStatusBadge status={row.original.status} />,
    }),
    columnHelper.accessor('varietyName', {
      id: 'variety',
      header: 'Variety',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Variety' },
    }),
    columnHelper.accessor('sizeName', {
      id: 'size',
      header: 'Size',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Size' },
      cell: ({ row }) => formatSeedSize(row.original.sizeName),
    }),
    columnHelper.accessor('generationName', {
      id: 'generation',
      header: 'Generation',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Generation' },
    }),
    columnHelper.accessor((row) => bagsValue(row.bags), {
      id: 'bags',
      header: 'Bags',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      aggregationFn: 'sum',
      meta: { filterLabel: 'Bags' },
      cell: ({ row }) => <span className="tabular-nums">{row.original.bags}</span>,
      aggregatedCell: ({ getValue }) => (
        <span className="font-semibold tabular-nums">
          {formatAggregatedNumber(getValue(), formatReportBags)}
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
      cell: ({ row }) => row.original.remarks?.trim() || emptyValue(),
    }),
  ]);
}
