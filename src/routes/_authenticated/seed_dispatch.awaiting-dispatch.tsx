import { createFileRoute } from '@tanstack/react-router';
import { seedSizesQueryOptions } from '@/features/master/api/use-seed-sizes';
import { seedContractsQueryOptions } from '@/features/seed-contract/api/use-seed-contracts';
import { seedDispatchesQueryOptions } from '@/features/seed-dispatch/api/use-seed-dispatches';
import { AwaitingDispatchTabContent } from '@/features/seed-dispatch/components/awaiting-dispatch/AwaitingDispatchTabContent';

export const Route = createFileRoute('/_authenticated/seed_dispatch/awaiting-dispatch')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(seedContractsQueryOptions());
    void context.queryClient.prefetchQuery(seedDispatchesQueryOptions());
    void context.queryClient.prefetchQuery(seedSizesQueryOptions());
  },
  component: SeedDispatchAwaitingDispatchPage,
});

function SeedDispatchAwaitingDispatchPage() {
  return <AwaitingDispatchTabContent />;
}
