import { createFileRoute } from '@tanstack/react-router';
import { seedContractsQueryOptions } from '@/features/seed-contract/api/use-seed-contracts';
import { ReportTabContent } from '@/features/seed-contract/components/report/ReportTabContent';

export const Route = createFileRoute('/_authenticated/seed_contract/report')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(seedContractsQueryOptions());
  },
  component: SeedContractReportPage,
});

function SeedContractReportPage() {
  return <ReportTabContent />;
}
