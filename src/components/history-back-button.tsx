import { useCanGoBack, useNavigate, useRouter } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMe } from '@/features/auth/api/use-me';
import { isFieldOfficerRole } from '@/features/auth/lib/authorization';

type HistoryBackButtonProps = {
  /** Used when there is no browser history to go back to. */
  fallbackTo?: '/dashboard' | '/field_operations' | '/farmers';
};

export function HistoryBackButton({ fallbackTo }: HistoryBackButtonProps) {
  const router = useRouter();
  const navigate = useNavigate();
  const canGoBack = useCanGoBack();
  const { data: me } = useMe();
  const isFieldOfficer = isFieldOfficerRole(me?.user.role);

  const resolvedFallback =
    fallbackTo ?? (isFieldOfficer ? '/dashboard' : '/field_operations');

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="-ml-2 w-fit text-muted-foreground hover:text-foreground"
      onClick={() => {
        const loc = router.state.location;
        // FO activity pages: history often has overview, which immediately re-redirects to
        // data-entries. Prefer an explicit leave to the fallback (dashboard).
        const preferFallback =
          isFieldOfficer && loc.pathname.startsWith('/field_operations/');
        if (canGoBack && !preferFallback) {
          router.history.back();
          return;
        }
        void navigate({ to: resolvedFallback });
      }}
    >
      <ArrowLeft className="size-4" />
      Back
    </Button>
  );
}
