import { createColumnHelper } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import type { MasterTableFeatures } from '@/features/master/lib/master-table-features';
import { formatContractDate } from '@/features/seed-contract/lib/format-seed-contract';
import {
  type AwaitingDeliveryLot,
  awaitingQuantityLabel,
  formatAwaitingQuantity,
} from '@/features/seed-dispatch/lib/awaiting-lots';

const columnHelper = createColumnHelper<MasterTableFeatures, AwaitingDeliveryLot>();

function emptyValue() {
  return <span className="text-muted-foreground">—</span>;
}

export function createAwaitingDispatchColumns() {
  return columnHelper.columns([
    columnHelper.accessor((row) => row.farmerName, {
      id: 'farmer',
      header: 'Farmer',
      filterFn: 'includesString',
      sortFn: 'text',
      cell: ({ row }) => (
        <div className="min-w-40 leading-snug">
          <p className="text-sm font-semibold">{row.original.farmerName || '—'}</p>
          <p className="text-xs text-muted-foreground">{row.original.stationName || '—'}</p>
        </div>
      ),
    }),
    columnHelper.accessor((row) => row.stationName, {
      id: 'station',
      header: 'Station',
      sortFn: 'text',
    }),
    columnHelper.accessor((row) => row.varietyName, {
      id: 'variety',
      header: 'Variety',
      sortFn: 'text',
      cell: ({ getValue }) => <span className="text-sm">{getValue() || '—'}</span>,
    }),
    columnHelper.accessor((row) => row.deliveryDate, {
      id: 'deliveryDate',
      header: 'Delivery date',
      sortFn: 'alphanumeric',
      cell: ({ row }) => {
        const formatted = formatContractDate(row.original.deliveryDate);
        return formatted ? (
          <span className="whitespace-nowrap text-muted-foreground">{formatted}</span>
        ) : (
          emptyValue()
        );
      },
    }),
    columnHelper.accessor((row) => (row.isAcresBased ? 'Acres' : 'Bags'), {
      id: 'basis',
      header: 'Basis',
      sortFn: 'text',
      cell: ({ getValue }) => (
        <Badge variant="outline" className="bg-background font-normal">
          {getValue()}
        </Badge>
      ),
    }),
    columnHelper.accessor((row) => row.approvedQuantity, {
      id: 'approved',
      header: 'Approved',
      sortFn: 'alphanumeric',
      cell: ({ row }) => (
        <span className="tabular-nums">
          {row.original.isAcresBased
            ? formatAwaitingQuantity(row.original.approvedQuantity)
            : formatAwaitingQuantity(row.original.approvedQuantity, 0)}
        </span>
      ),
    }),
    columnHelper.accessor((row) => row.dispatchedQuantity, {
      id: 'dispatched',
      header: 'Dispatched',
      sortFn: 'alphanumeric',
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-sm tabular-nums">
          {awaitingQuantityLabel(row.original, row.original.dispatchedQuantity)}
        </span>
      ),
    }),
    columnHelper.accessor((row) => row.remainingQuantity, {
      id: 'remaining',
      header: 'Remaining',
      sortFn: 'alphanumeric',
      cell: ({ row }) => (
        <Badge variant="secondary" className="font-normal tabular-nums">
          {row.original.remainingQuantity <= 0
            ? 'Fulfilled'
            : awaitingQuantityLabel(row.original, row.original.remainingQuantity)}
        </Badge>
      ),
    }),
    columnHelper.accessor((row) => row.fulfillmentPercent, {
      id: 'fulfillment',
      header: 'Fulfillment',
      sortFn: 'alphanumeric',
      cell: ({ row }) => {
        const percent = row.original.fulfillmentPercent;
        const fulfillmentLabel = percent >= 100 ? 'Fulfilled' : percent > 0 ? 'Partial' : null;
        return (
          <div className="flex w-full max-w-38 flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="tabular-nums">{percent}%</span>
              {fulfillmentLabel ? (
                <span className="text-xs text-muted-foreground">{fulfillmentLabel}</span>
              ) : null}
            </div>
            <Progress value={percent} className="h-1.5" aria-label={`${percent}% fulfilled`} />
          </div>
        );
      },
    }),
  ]);
}
