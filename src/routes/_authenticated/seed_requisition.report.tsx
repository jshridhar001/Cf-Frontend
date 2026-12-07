import { createFileRoute } from '@tanstack/react-router';
import { seedContractsQueryOptions } from '@/features/seed-contract/api/use-seed-contracts';
import { ReportTabContent } from '@/features/seed-requisition/components/report/ReportTabContent';

export const Route = createFileRoute('/_authenticated/seed_requisition/report')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(seedContractsQueryOptions());
  },
  component: SeedRequisitionReportPage,
});

function SeedRequisitionReportPage() {
  return <ReportTabContent />;
}
