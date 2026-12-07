import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/_authenticated/field_officer_monitor/$officerId/')({
  beforeLoad: ({ params }) => {
    throw redirect({
      to: '/field_officer_monitor/$officerId/overview',
      params: { officerId: params.officerId },
    });
  },
});
