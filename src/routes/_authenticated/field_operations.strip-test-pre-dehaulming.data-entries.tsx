import { createFileRoute } from '@tanstack/react-router';
import { stripTestGroupsQueryOptions } from '@/features/field-operations/strip-test/api/use-strip-test-groups';
import { DataEntriesTabContent } from '@/features/field-operations/strip-test/components/data-entries/DataEntriesTabContent';

export const Route = createFileRoute(
  '/_authenticated/field_operations/strip-test-pre-dehaulming/data-entries',
)({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(stripTestGroupsQueryOptions());
  },
  component: StripTestPreDehaulmingDataEntriesPage,
});

function StripTestPreDehaulmingDataEntriesPage() {
  return (
    <DataEntriesTabContent
      type="PRE_DEHAULMING"
      description="Review pre-dehaulming strips and the tuber records on each strip."
    />
  );
}
