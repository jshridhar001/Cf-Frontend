import { createFileRoute, redirect } from '@tanstack/react-router';
import { StripTestPage } from '@/features/field-operations/strip-test/components/strip-test-page';

export const Route = createFileRoute('/_authenticated/field_operations/strip-test-pre-dehaulming')({
  beforeLoad: ({ location }) => {
    if (
      location.pathname === '/field_operations/strip-test-pre-dehaulming' ||
      location.pathname === '/field_operations/strip-test-pre-dehaulming/'
    ) {
      throw redirect({ to: '/field_operations/strip-test-pre-dehaulming/overview' });
    }
  },
  component: StripTestPreDehaulmingPage,
});

function StripTestPreDehaulmingPage() {
  return <StripTestPage section="pre-dehaulming" />;
}
