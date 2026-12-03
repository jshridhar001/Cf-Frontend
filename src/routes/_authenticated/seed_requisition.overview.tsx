import { createFileRoute } from '@tanstack/react-router';
import { seedContractsQueryOptions } from '@/features/seed-contract/api/use-seed-contracts';
import { seedRequisitionsQueryOptions } from '@/features/seed-requisition/api/use-seed-requisitions';
import { OverviewTabContent } from '@/features/seed-requisition/components/overview/OverviewTabContent';

export const Route = createFileRoute('/_authenticated/seed_requisition/overview')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(seedRequisitionsQueryOptions());
    void context.queryClient.prefetchQuery(seedContractsQueryOptions());
  },
  component: SeedRequisitionOverviewPage,
});

function SeedRequisitionOverviewPage() {
  return <OverviewTabContent />;
}
