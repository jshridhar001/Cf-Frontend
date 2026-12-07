import { createFileRoute } from '@tanstack/react-router';
import { stockTransfersQueryOptions } from '@/features/transfer-stock/api/use-stock-transfers';
import { ReportTabContent } from '@/features/transfer-stock/components/report/ReportTabContent';

export const Route = createFileRoute('/_authenticated/transfer_stock/report')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(stockTransfersQueryOptions());
  },
  component: TransferStockReportPage,
});

function TransferStockReportPage() {
  return <ReportTabContent />;
}
