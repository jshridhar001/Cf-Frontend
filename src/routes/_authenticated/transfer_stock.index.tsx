import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/_authenticated/transfer_stock/')({
  beforeLoad: () => {
    throw redirect({ to: '/transfer_stock/overview' });
  },
});
