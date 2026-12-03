import { createFileRoute } from '@tanstack/react-router';
import { stripTestGroupsQueryOptions } from '@/features/field-operations/strip-test/api/use-strip-test-groups';
import { DataEntriesTabContent } from '@/features/field-operations/strip-test/components/data-entries/DataEntriesTabContent';

export const Route = createFileRoute(
  '/_authenticated/field_operations/strip-test-post-dehaulming/data-entries',
)({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(stripTestGroupsQueryOptions());
  },
  component: StripTestPostDehaulmingDataEntriesPage,
});

function StripTestPostDehaulmingDataEntriesPage() {
  return (
    <DataEntriesTabContent
      type="POST_DEHAULMING"
      description="Review post-dehaulming strips and the tuber records on each strip."
    />
  );
}
