import { createFileRoute, redirect } from '@tanstack/react-router';
import { StripTestPage } from '@/features/field-operations/strip-test/components/strip-test-page';

export const Route = createFileRoute('/_authenticated/field_operations/strip-test-post-dehaulming')(
  {
    beforeLoad: ({ location }) => {
      if (
        location.pathname === '/field_operations/strip-test-post-dehaulming' ||
        location.pathname === '/field_operations/strip-test-post-dehaulming/'
      ) {
        throw redirect({ to: '/field_operations/strip-test-post-dehaulming/overview' });
      }
    },
    component: StripTestPostDehaulmingPage,
  },
);

function StripTestPostDehaulmingPage() {
  return <StripTestPage section="post-dehaulming" />;
}
