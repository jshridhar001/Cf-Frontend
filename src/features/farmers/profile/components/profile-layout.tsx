import { Link, Outlet } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { useProfileData } from '@/features/farmers/profile/api/use-profile-data';
import { ProfileKpis } from '@/features/farmers/profile/components/profile-kpis';
import { ProfileTabsNav } from '@/features/farmers/profile/components/profile-tabs-nav';
import type { ProfileKind } from '@/features/farmers/profile/types';

export function BackLink({ to, label }: { to: '/master/farmers'; label: string }) {
  return (
    <Button
      variant="ghost"
      size="sm"
      className="-ml-2 h-9 w-fit text-muted-foreground hover:text-foreground"
      asChild
    >
      <Link to={to}>
        <ArrowLeft className="size-4" />
        {label}
      </Link>
    </Button>
  );
}

export function ProfileLayout({
  kind,
  id,
  farmerIds,
  header,
  beforeTabs,
}: {
  kind: ProfileKind;
  id: string;
  farmerIds: readonly string[];
  header: ReactNode;
  beforeTabs?: ReactNode;
}) {
  const { stats, isPending } = useProfileData(farmerIds);

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-6">
      <BackLink to="/master/farmers" label="Back to farmers" />
      {header}
      <ProfileKpis stats={stats} isPending={isPending} />
      {beforeTabs}
      <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
        <ProfileTabsNav
          kind={kind}
          id={id}
          counts={
            isPending
              ? {}
              : {
                  'seed-contract': stats.contracts,
                  'seed-requisition': stats.requisitions.total,
                  'seed-dispatch': stats.dispatches.total,
                  'seed-and-fields': stats.fields.count,
                }
          }
        />
        <Outlet />
      </div>
    </div>
  );
}
