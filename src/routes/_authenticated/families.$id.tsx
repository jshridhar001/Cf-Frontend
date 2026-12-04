import { createFileRoute } from '@tanstack/react-router';
import { familyProfileQueryOptions } from '@/features/family-profile/api/use-family-profile';
import { FamilyProfilePage } from '@/features/family-profile/components/family-profile-page';

export const Route = createFileRoute('/_authenticated/families/$id')({
  loader: ({ context, params }) => {
    void context.queryClient.prefetchQuery(familyProfileQueryOptions(params.id));
  },
  component: FamilyProfileRoute,
});

function FamilyProfileRoute() {
  const { id } = Route.useParams();
  return <FamilyProfilePage familyId={id} />;
}
