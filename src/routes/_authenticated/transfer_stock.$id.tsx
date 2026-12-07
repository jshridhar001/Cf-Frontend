import { createFileRoute } from '@tanstack/react-router';
import { stockTransferQueryOptions } from '@/features/transfer-stock/api/use-stock-transfer';
import { TransferStockDetailPage } from '@/features/transfer-stock/detail/components/TransferStockDetailPage';

export const Route = createFileRoute('/_authenticated/transfer_stock/$id')({
  loader: ({ context, params }) => {
    void context.queryClient.prefetchQuery(stockTransferQueryOptions(params.id));
  },
  component: TransferStockDetailRoute,
});

function TransferStockDetailRoute() {
  const { id } = Route.useParams();
  return <TransferStockDetailPage id={id} />;
}
