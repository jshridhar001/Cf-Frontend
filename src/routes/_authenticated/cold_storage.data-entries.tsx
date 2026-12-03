import { createFileRoute } from '@tanstack/react-router';
import { coldStorageGatePassesQueryOptions } from '@/features/cold-storage/api/use-cold-storage-gate-passes';
import { DataEntriesTabContent } from '@/features/cold-storage/components/data-entries/DataEntriesTabContent';

export const Route = createFileRoute('/_authenticated/cold_storage/data-entries')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(coldStorageGatePassesQueryOptions());
  },
  component: ColdStorageDataEntriesPage,
});

function ColdStorageDataEntriesPage() {
  return <DataEntriesTabContent />;
}
