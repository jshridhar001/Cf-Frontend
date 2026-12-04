import { createFileRoute } from '@tanstack/react-router';
import { SeedContractTab } from '@/features/farmers/profile/tabs/seed-contract-tab';
import { seedContractsQueryOptions } from '@/features/seed-contract/api/use-seed-contracts';

export const Route = createFileRoute('/_authenticated/families/$id/seed-contract')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(seedContractsQueryOptions());
  },
  component: SeedContractTabRoute,
});

function SeedContractTabRoute() {
  const { id } = Route.useParams();
  return <SeedContractTab kind="family" id={id} />;
}
