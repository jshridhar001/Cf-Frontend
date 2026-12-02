import { createFileRoute } from '@tanstack/react-router';
import { farmersQueryOptions } from '@/legacy/features/farmers/overview/api/use-farmers';
import FarmersOverviewPage from '@/legacy/features/farmers/overview/components/FarmersOverviewPage';

export const Route = createFileRoute('/_authenticated/farmers/overview')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(farmersQueryOptions());
  },
  component: FarmersOverviewPage,
});
