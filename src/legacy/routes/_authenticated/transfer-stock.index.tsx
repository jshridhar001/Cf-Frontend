import { createFileRoute } from '@tanstack/react-router';
import { TransferStockOverviewPage } from '@/legacy/features/transfer-stock/overview/components/TransferStockOverviewPage';

export const Route = createFileRoute('/_authenticated/transfer-stock/')({
  component: TransferStockOverviewPage,
});
