import { createFileRoute } from '@tanstack/react-router';
import { farmersQueryOptions } from '@/features/master/farmers/api/use-farmers';
import { FarmersListView } from '@/features/master/farmers/components/farmers-list-view';

export const Route = createFileRoute('/_authenticated/farmers/')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(farmersQueryOptions());
  },
  component: FarmersIndexPage,
});

function FarmersIndexPage() {
  return (
    <FarmersListView
      enableTableLayout
      onlyWithSeedContracts
      allowDeleteAll={false}
      linkToProfile
    />
  );
}
