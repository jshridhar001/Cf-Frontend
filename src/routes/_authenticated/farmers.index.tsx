import { createFileRoute } from '@tanstack/react-router';
import { HistoryBackButton } from '@/components/history-back-button';
import { useMe } from '@/features/auth/api/use-me';
import { isFieldOfficerRole } from '@/features/auth/lib/authorization';
import { farmersQueryOptions } from '@/features/master/farmers/api/use-farmers';
import { FarmersListView } from '@/features/master/farmers/components/farmers-list-view';

export const Route = createFileRoute('/_authenticated/farmers/')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(farmersQueryOptions());
  },
  component: FarmersIndexPage,
});

function FarmersIndexPage() {
  const { data: me } = useMe();
  const showBack = isFieldOfficerRole(me?.user.role);

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {showBack ? <HistoryBackButton fallbackTo="/dashboard" /> : null}
      <FarmersListView
        enableTableLayout
        onlyWithSeedContracts
        allowDeleteAll={false}
        linkToProfile
      />
    </div>
  );
}
