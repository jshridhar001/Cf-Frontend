import { createFileRoute } from '@tanstack/react-router';
import { irrigationsQueryOptions } from '@/features/field-operations/irrigation/api/use-irrigations';
import { DataEntriesTabContent } from '@/features/field-operations/irrigation/components/data-entries/DataEntriesTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/irrigation/data-entries')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(irrigationsQueryOptions());
  },
  component: IrrigationDataEntriesPage,
});

function IrrigationDataEntriesPage() {
  return <DataEntriesTabContent />;
}
