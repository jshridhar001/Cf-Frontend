import { createFileRoute } from '@tanstack/react-router';
import { seedDispatchesQueryOptions } from '@/features/seed-dispatch/api/use-seed-dispatches';
import { DataEntriesTabContent } from '@/features/seed-dispatch/components/data-entries/DataEntriesTabContent';

export const Route = createFileRoute('/_authenticated/seed_dispatch/data-entries')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(seedDispatchesQueryOptions());
  },
  component: SeedDispatchDataEntriesPage,
});

function SeedDispatchDataEntriesPage() {
  return <DataEntriesTabContent />;
}
