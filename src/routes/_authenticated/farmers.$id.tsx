import { createFileRoute } from '@tanstack/react-router';
import { FarmerProfilePage } from '@/features/farmers/profile/components/farmer-profile-page';
import { farmersQueryOptions } from '@/features/master/farmers/api/use-farmers';

export const Route = createFileRoute('/_authenticated/farmers/$id')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(farmersQueryOptions());
  },
  component: FarmerProfileRoute,
});

function FarmerProfileRoute() {
  const { id } = Route.useParams();
  return <FarmerProfilePage id={id} />;
}
