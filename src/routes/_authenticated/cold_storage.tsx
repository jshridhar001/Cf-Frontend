import { createFileRoute, redirect } from '@tanstack/react-router';
import { ColdStoragePage } from '@/features/cold-storage/components/cold-storage-page';

export const Route = createFileRoute('/_authenticated/cold_storage')({
  beforeLoad: ({ location }) => {
    if (location.pathname === '/cold_storage' || location.pathname === '/cold_storage/') {
      throw redirect({ to: '/cold_storage/overview' });
    }
  },
  component: ColdStoragePage,
});
