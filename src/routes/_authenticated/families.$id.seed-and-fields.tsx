import { createFileRoute } from '@tanstack/react-router';
import { SeedAndFieldsTab } from '@/features/farmers/profile/tabs/seed-and-fields-tab';
import { fieldMasterQueryOptions } from '@/features/field-operations/fields/api/use-field-master';

export const Route = createFileRoute('/_authenticated/families/$id/seed-and-fields')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(fieldMasterQueryOptions());
  },
  component: SeedAndFieldsTabRoute,
});

function SeedAndFieldsTabRoute() {
  const { id } = Route.useParams();
  return <SeedAndFieldsTab kind="family" id={id} />;
}
