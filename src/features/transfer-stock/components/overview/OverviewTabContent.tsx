import { useMemo } from 'react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useStockTransfers } from '@/features/transfer-stock/api/use-stock-transfers';
import {
  computeTransferAnalytics,
  type TransferBreakdownRow,
} from '@/features/transfer-stock/lib/compute-transfer-analytics';
import {
  formatStockTransferStatus,
  STOCK_TRANSFER_STATUSES,
} from '@/features/transfer-stock/types';
import { getApiErrorMessage } from '@/lib/api-client';

function OverviewSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {['all', 'pending', 'received', 'null'].map((key) => (
          <Skeleton key={key} className="h-28 rounded-4xl" />
        ))}
      </div>
      <Skeleton className="h-64 w-full rounded-4xl" />
      <Skeleton className="h-64 w-full rounded-4xl" />
    </div>
  );
}

function BreakdownTable({
  title,
  description,
  nameHeader,
  rows,
}: {
  title: string;
  description: string;
  nameHeader: string;
  rows: TransferBreakdownRow[];
}) {
  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </PageCardHeader>
      <PageCardContent>
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No data yet.</p>
        ) : (
          <div className="overflow-hidden rounded-md border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead>{nameHeader}</TableHead>
                  <TableHead className="text-right">Transfers</TableHead>
                  <TableHead className="text-right">Bags</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.slice(0, 10).map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.name}</TableCell>
                    <TableCell className="text-right tabular-nums">{row.count}</TableCell>
                    <TableCell className="text-right tabular-nums">{row.bags}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </PageCardContent>
    </PageCard>
  );
}

export function OverviewTabContent() {
  const { data: transfers, isPending, isError, error } = useStockTransfers();

  const analytics = useMemo(
    () => (transfers ? computeTransferAnalytics(transfers) : null),
    [transfers],
  );

  if (isPending && transfers === undefined) return <OverviewSkeleton />;

  if (isError && transfers === undefined) {
    return (
      <p className="text-sm text-destructive">
        {getApiErrorMessage(error, 'Failed to load transfers.')}
      </p>
    );
  }

  if (!transfers || !analytics) return null;

  if (transfers.length === 0) {
    return (
      <PageCard>
        <PageCardHeader>
          <CardTitle>No transfers to analyze</CardTitle>
          <CardDescription>
            Create transfers under Data entries to see status and bag totals here.
          </CardDescription>
        </PageCardHeader>
      </PageCard>
    );
  }

  const statusCards = [
    { key: 'all' as const, label: 'All transfers' },
    ...STOCK_TRANSFER_STATUSES.map((status) => ({
      key: status,
      label: formatStockTransferStatus(status),
    })),
  ];

  return (
    <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {statusCards.map((card) => {
          const totals = analytics.byStatus[card.key];
          return (
            <PageCard key={card.key}>
              <PageCardHeader>
                <CardDescription>{card.label}</CardDescription>
                <CardTitle className="text-2xl tabular-nums">{totals.count}</CardTitle>
              </PageCardHeader>
              <PageCardContent>
                <p className="text-sm text-muted-foreground tabular-nums">
                  {totals.bags} {totals.bags === 1 ? 'bag' : 'bags'}
                </p>
              </PageCardContent>
            </PageCard>
          );
        })}
      </div>

      <BreakdownTable
        title="By variety"
        description="Bags moved per variety across all transfers."
        nameHeader="Variety"
        rows={analytics.byVariety}
      />
      <BreakdownTable
        title="By source farmer"
        description="Transfers and bags leaving each farmer."
        nameHeader="Farmer"
        rows={analytics.byFromFarmer}
      />
    </div>
  );
}
