import { createFileRoute } from '@tanstack/react-router';
import { fieldVisitsQueryOptions } from '@/features/field-operations/field-visit/api/use-field-visits';
import { DataEntriesTabContent } from '@/features/field-operations/field-visit/components/data-entries/DataEntriesTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/field-visit/data-entries')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(fieldVisitsQueryOptions());
  },
  component: FieldVisitDataEntriesPage,
});

function FieldVisitDataEntriesPage() {
  return <DataEntriesTabContent />;
}
