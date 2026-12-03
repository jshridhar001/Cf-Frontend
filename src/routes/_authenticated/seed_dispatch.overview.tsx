import { createFileRoute } from '@tanstack/react-router';
import { seedSizesQueryOptions } from '@/features/master/api/use-seed-sizes';
import { seedContractsQueryOptions } from '@/features/seed-contract/api/use-seed-contracts';
import { seedDispatchesQueryOptions } from '@/features/seed-dispatch/api/use-seed-dispatches';
import { OverviewTabContent } from '@/features/seed-dispatch/components/overview/OverviewTabContent';

export const Route = createFileRoute('/_authenticated/seed_dispatch/overview')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(seedContractsQueryOptions());
    void context.queryClient.prefetchQuery(seedDispatchesQueryOptions());
    void context.queryClient.prefetchQuery(seedSizesQueryOptions());
  },
  component: SeedDispatchOverviewPage,
});

function SeedDispatchOverviewPage() {
  return <OverviewTabContent />;
}
