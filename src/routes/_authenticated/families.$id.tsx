import { createFileRoute } from '@tanstack/react-router';
import { FamilyProfilePage } from '@/features/family-profile/components/family-profile-page';

export const Route = createFileRoute('/_authenticated/families/$id')({
  component: FamilyProfileRoute,
});

function FamilyProfileRoute() {
  return <FamilyProfilePage />;
}
