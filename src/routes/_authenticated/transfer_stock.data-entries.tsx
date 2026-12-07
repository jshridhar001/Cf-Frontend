import { createFileRoute } from '@tanstack/react-router';
import { stockTransfersQueryOptions } from '@/features/transfer-stock/api/use-stock-transfers';
import { DataEntriesTabContent } from '@/features/transfer-stock/components/data-entries/DataEntriesTabContent';

export const Route = createFileRoute('/_authenticated/transfer_stock/data-entries')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(stockTransfersQueryOptions());
  },
  component: TransferStockDataEntriesPage,
});

function TransferStockDataEntriesPage() {
  return <DataEntriesTabContent />;
}
