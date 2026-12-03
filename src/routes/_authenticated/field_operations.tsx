import { createFileRoute, Outlet } from '@tanstack/react-router';

export const Route = createFileRoute('/_authenticated/field_operations')({
  component: FieldOperationsLayout,
});

function FieldOperationsLayout() {
  return <Outlet />;
}
