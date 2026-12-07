import { Link } from '@tanstack/react-router';
import { createColumnHelper } from '@tanstack/react-table';
import type { MasterTableFeatures } from '@/features/master/lib/master-table-features';
import { TransferLifecycleControls } from '@/features/transfer-stock/components/transfer-lifecycle-controls';
import { TransferStatusBadge } from '@/features/transfer-stock/components/transfer-status-badge';
import { formatFarmerLabel } from '@/features/transfer-stock/lib/format';
import {
  formatTransferDate,
  type StockTransfer,
  totalTransferBags,
} from '@/features/transfer-stock/types';

const columnHelper = createColumnHelper<MasterTableFeatures, StockTransfer>();

export function createStockTransferColumns() {
  return columnHelper.columns([
    columnHelper.accessor((row) => row.transferDate ?? row.createdAt, {
      id: 'transferDate',
      header: 'Date',
      sortFn: 'alphanumeric',
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {formatTransferDate(row.original.transferDate ?? row.original.createdAt)}
        </span>
      ),
    }),
    columnHelper.accessor((row) => formatFarmerLabel(row.fromFarmer), {
      id: 'fromFarmer',
      header: 'From',
      sortFn: 'text',
      cell: ({ row }) => (
        <Link
          to="/transfer_stock/$id"
          params={{ id: row.original.id }}
          className="font-medium hover:underline"
        >
          {formatFarmerLabel(row.original.fromFarmer)}
        </Link>
      ),
    }),
    columnHelper.accessor((row) => formatFarmerLabel(row.toFarmer), {
      id: 'toFarmer',
      header: 'To',
      sortFn: 'text',
    }),
    columnHelper.accessor('toLocation', {
      header: 'Destination',
      sortFn: 'text',
      cell: ({ row }) => (
        <span className="block max-w-48 truncate">{row.original.toLocation}</span>
      ),
    }),
    columnHelper.accessor('truckNumber', {
      header: 'Truck',
      sortFn: 'text',
      cell: ({ row }) => (
        <span className="uppercase">{row.original.truckNumber?.trim() || '—'}</span>
      ),
    }),
    columnHelper.accessor((row) => totalTransferBags(row), {
      id: 'bags',
      header: 'Bags',
      sortFn: 'alphanumeric',
      cell: ({ row }) => (
        <span className="tabular-nums">{totalTransferBags(row.original)}</span>
      ),
    }),
    columnHelper.accessor((row) => String(row.status), {
      id: 'status',
      header: 'Status',
      sortFn: 'text',
      filterFn: 'includesString',
      cell: ({ row }) => <TransferStatusBadge status={row.original.status} />,
    }),
    columnHelper.display({
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => (
        <TransferLifecycleControls transfer={row.original} variant="menu" />
      ),
    }),
  ]);
}
