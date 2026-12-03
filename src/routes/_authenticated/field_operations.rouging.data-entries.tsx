import { createFileRoute } from '@tanstack/react-router';
import { rougingsQueryOptions } from '@/features/field-operations/rouging/api/use-rougings';
import { DataEntriesTabContent } from '@/features/field-operations/rouging/components/data-entries/DataEntriesTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/rouging/data-entries')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(rougingsQueryOptions());
  },
  component: RougingDataEntriesPage,
});

function RougingDataEntriesPage() {
  return <DataEntriesTabContent />;
}
