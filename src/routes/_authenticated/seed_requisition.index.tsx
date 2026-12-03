import { createFileRoute } from '@tanstack/react-router';
import { SeedRequisitionPage } from '@/features/seed-requisition/components/seed-requisition-page';

export const Route = createFileRoute('/_authenticated/seed_requisition/')({
  component: SeedRequisitionPage,
});
