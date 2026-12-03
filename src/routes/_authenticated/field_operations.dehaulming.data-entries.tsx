import { createFileRoute } from '@tanstack/react-router';
import { dehaulmingsQueryOptions } from '@/features/field-operations/dehaulming/api/use-dehaulmings';
import { DataEntriesTabContent } from '@/features/field-operations/dehaulming/components/data-entries/DataEntriesTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/dehaulming/data-entries')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(dehaulmingsQueryOptions());
  },
  component: DehaulmingDataEntriesPage,
});

function DehaulmingDataEntriesPage() {
  return <DataEntriesTabContent />;
}
