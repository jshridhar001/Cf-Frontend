import { createFileRoute } from '@tanstack/react-router';
import { seedRequisitionsQueryOptions } from '@/features/seed-requisition/api/use-seed-requisitions';
import { DataEntriesTabContent } from '@/features/seed-requisition/components/data-entries/DataEntriesTabContent';

export const Route = createFileRoute('/_authenticated/seed_requisition/data-entries')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(seedRequisitionsQueryOptions());
  },
  component: SeedRequisitionDataEntriesPage,
});

function SeedRequisitionDataEntriesPage() {
  return <DataEntriesTabContent />;
}
