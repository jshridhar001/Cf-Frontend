import { createFileRoute } from '@tanstack/react-router';
import { SeedRequisitionTab } from '@/features/farmers/profile/tabs/seed-requisition-tab';
import { seedContractsQueryOptions } from '@/features/seed-contract/api/use-seed-contracts';

export const Route = createFileRoute('/_authenticated/farmers/$id/seed-requisition')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(seedContractsQueryOptions());
  },
  component: SeedRequisitionTabRoute,
});

function SeedRequisitionTabRoute() {
  const { id } = Route.useParams();
  return <SeedRequisitionTab kind="farmer" id={id} />;
}
