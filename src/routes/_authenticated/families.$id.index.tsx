import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/_authenticated/families/$id/')({
  beforeLoad: ({ params }) => {
    throw redirect({ to: '/families/$id/seed-contract', params, replace: true });
  },
});
