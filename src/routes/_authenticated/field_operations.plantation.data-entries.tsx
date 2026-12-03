import { createFileRoute } from '@tanstack/react-router';
import { plantationsQueryOptions } from '@/features/field-operations/plantation/api/use-plantations';
import { DataEntriesTabContent } from '@/features/field-operations/plantation/components/data-entries/DataEntriesTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/plantation/data-entries')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(plantationsQueryOptions());
  },
  component: PlantationDataEntriesPage,
});

function PlantationDataEntriesPage() {
  return <DataEntriesTabContent />;
}
