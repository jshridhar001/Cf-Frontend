import { createFileRoute } from '@tanstack/react-router';
import { SeedDispatchPage } from '@/features/seed-dispatch/components/seed-dispatch-page';

export const Route = createFileRoute('/_authenticated/seed_dispatch/')({
  component: SeedDispatchPage,
});
