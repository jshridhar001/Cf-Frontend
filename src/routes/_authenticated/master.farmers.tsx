import { createFileRoute } from '@tanstack/react-router';
import { FarmersTabContent } from '@/features/master/components/farmers/FarmersTabContent';
import { farmersQueryOptions } from '@/features/master/farmers/api/use-farmers';

export const Route = createFileRoute('/_authenticated/master/farmers')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(farmersQueryOptions());
  },
  component: MasterFarmersPage,
});

function MasterFarmersPage() {
  return <FarmersTabContent />;
}
