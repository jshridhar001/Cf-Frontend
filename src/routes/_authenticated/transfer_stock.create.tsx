import { createFileRoute } from '@tanstack/react-router';
import { farmersQueryOptions } from '@/features/master/farmers/api/use-farmers';
import { CreateTransferStockPage } from '@/features/transfer-stock/create/components/CreateTransferStockPage';

export const Route = createFileRoute('/_authenticated/transfer_stock/create')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(farmersQueryOptions());
  },
  component: CreateTransferStockPage,
});
