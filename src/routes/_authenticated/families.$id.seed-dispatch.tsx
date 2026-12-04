import { createFileRoute } from '@tanstack/react-router';
import { SeedDispatchTab } from '@/features/farmers/profile/tabs/seed-dispatch-tab';
import { seedDispatchesQueryOptions } from '@/features/seed-dispatch/api/use-seed-dispatches';

export const Route = createFileRoute('/_authenticated/families/$id/seed-dispatch')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(seedDispatchesQueryOptions());
  },
  component: SeedDispatchTabRoute,
});

function SeedDispatchTabRoute() {
  const { id } = Route.useParams();
  return <SeedDispatchTab kind="family" id={id} />;
}
