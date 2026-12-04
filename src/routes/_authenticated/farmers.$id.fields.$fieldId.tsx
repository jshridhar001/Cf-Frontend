import { createFileRoute } from '@tanstack/react-router';
import { FieldViewPage } from '@/features/field-view/components/field-view-page';

export const Route = createFileRoute('/_authenticated/farmers/$id/fields/$fieldId')({
  component: FieldViewRoute,
});

function FieldViewRoute() {
  const { id } = Route.useParams();
  return <FieldViewPage farmerId={id} />;
}
