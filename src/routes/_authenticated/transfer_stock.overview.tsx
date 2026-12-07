import { createFileRoute } from '@tanstack/react-router';
import { stockTransfersQueryOptions } from '@/features/transfer-stock/api/use-stock-transfers';
import { OverviewTabContent } from '@/features/transfer-stock/components/overview/OverviewTabContent';

export const Route = createFileRoute('/_authenticated/transfer_stock/overview')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(stockTransfersQueryOptions());
  },
  component: TransferStockOverviewPage,
});

function TransferStockOverviewPage() {
  return <OverviewTabContent />;
}
