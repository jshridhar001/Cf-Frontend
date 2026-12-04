import { createFileRoute, Outlet, useRouterState } from '@tanstack/react-router';
import { farmerProfileQueryOptions } from '@/features/farmer-profile/api/use-farmer-profile';
import { FarmerProfilePage } from '@/features/farmer-profile/components/farmer-profile-page';

export const Route = createFileRoute('/_authenticated/farmers/$id')({
  loader: ({ context, params }) => {
    void context.queryClient.prefetchQuery(farmerProfileQueryOptions(params.id));
  },
  component: FarmerProfileLayout,
});

function FarmerProfileLayout() {
  const { id } = Route.useParams();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const fieldPath = `/farmers/${id}/fields/`;
  const fieldRest = pathname.startsWith(fieldPath)
    ? pathname.slice(fieldPath.length).replace(/\/$/, '')
    : '';
  const isFieldView = fieldRest.length > 0 && !fieldRest.includes('/');

  if (isFieldView) {
    return <Outlet />;
  }

  return <FarmerProfilePage farmerId={id} />;
}
