import { createFileRoute } from '@tanstack/react-router';
import { FamilyProfilePage } from '@/features/farmers/profile/components/family-profile-page';
import { farmersQueryOptions } from '@/features/master/farmers/api/use-farmers';

export const Route = createFileRoute('/_authenticated/families/$id')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(farmersQueryOptions());
  },
  component: FamilyProfileRoute,
});

function FamilyProfileRoute() {
  const { id } = Route.useParams();
  return <FamilyProfilePage id={id} />;
}
