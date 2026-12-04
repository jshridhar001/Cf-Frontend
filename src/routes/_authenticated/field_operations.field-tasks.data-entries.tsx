import { createFileRoute } from '@tanstack/react-router';
import { fieldTasksQueryOptions } from '@/features/field-operations/field-task/api/use-field-tasks';
import { DataEntriesTabContent } from '@/features/field-operations/field-task/components/data-entries/DataEntriesTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/field-tasks/data-entries')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(fieldTasksQueryOptions());
  },
  component: FieldTaskDataEntriesPage,
});

function FieldTaskDataEntriesPage() {
  return <DataEntriesTabContent />;
}
