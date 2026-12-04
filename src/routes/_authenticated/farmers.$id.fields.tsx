import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/_authenticated/farmers/$id/fields')({
  beforeLoad: ({ location, params }) => {
    const path = location.pathname.replace(/\/$/, '');
    if (path === `/farmers/${params.id}/fields`) {
      throw redirect({ to: '/farmers/$id', params: { id: params.id } });
    }
  },
  component: FarmerFieldsLayout,
});

function FarmerFieldsLayout() {
  return <Outlet />;
}
