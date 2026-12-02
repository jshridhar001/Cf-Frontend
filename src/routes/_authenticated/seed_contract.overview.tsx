import { createFileRoute } from '@tanstack/react-router';
import { seedContractsQueryOptions } from '@/features/seed-contract/api/use-seed-contracts';
import { OverviewTabContent } from '@/features/seed-contract/components/overview/OverviewTabContent';

export const Route = createFileRoute('/_authenticated/seed_contract/overview')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(seedContractsQueryOptions());
  },
  component: SeedContractOverviewPage,
});

function SeedContractOverviewPage() {
  return <OverviewTabContent />;
}
