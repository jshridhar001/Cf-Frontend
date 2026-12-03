import { createFileRoute } from '@tanstack/react-router';
import { OverviewTabContent } from '@/features/cold-storage/components/overview/OverviewTabContent';
import { allFacilityStockQueryOptions } from '@/features/master/api/use-facility-stock';

export const Route = createFileRoute('/_authenticated/cold_storage/overview')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(allFacilityStockQueryOptions());
  },
  component: ColdStorageOverviewPage,
});

function ColdStorageOverviewPage() {
  return <OverviewTabContent />;
}
