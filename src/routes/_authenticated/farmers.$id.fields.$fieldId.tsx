import { createFileRoute } from '@tanstack/react-router';
import { fieldQueryOptions } from '@/features/farmer-profile/fields/api/use-field';
import { fieldDehaulmingsQueryOptions } from '@/features/field-view/api/use-field-dehaulmings';
import { fieldIrrigationsQueryOptions } from '@/features/field-view/api/use-field-irrigations';
import { fieldPlantationsQueryOptions } from '@/features/field-view/api/use-field-plantations';
import { fieldRougingsQueryOptions } from '@/features/field-view/api/use-field-rougings';
import { fieldStripTestGroupsQueryOptions } from '@/features/field-view/api/use-field-strip-test-groups';
import { FieldViewPage } from '@/features/field-view/components/field-view-page';

export const Route = createFileRoute('/_authenticated/farmers/$id/fields/$fieldId')({
  loader: ({ context, params }) => {
    const { fieldId } = params;
    void context.queryClient.prefetchQuery(fieldQueryOptions(fieldId));
    void context.queryClient.prefetchQuery(fieldPlantationsQueryOptions(fieldId));
    void context.queryClient.prefetchQuery(fieldIrrigationsQueryOptions(fieldId));
    void context.queryClient.prefetchQuery(fieldRougingsQueryOptions(fieldId));
    void context.queryClient.prefetchQuery(fieldDehaulmingsQueryOptions(fieldId));
    void context.queryClient.prefetchQuery(fieldStripTestGroupsQueryOptions(fieldId));
  },
  component: FieldViewRoute,
});

function FieldViewRoute() {
  const { id, fieldId } = Route.useParams();
  return <FieldViewPage farmerId={id} fieldId={fieldId} />;
}
