import { Link, Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import { ArrowLeftIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useMonitorOfficer } from '@/features/field-officer-monitor/api/use-monitor-officer';
import { getApiErrorMessage } from '@/lib/api-client';

const tabs = [
  { label: 'Overview', value: 'overview', to: '/field_officer_monitor/$officerId/overview' },
  { label: 'Attendance', value: 'attendance', to: '/field_officer_monitor/$officerId/attendance' },
  { label: 'Farmers', value: 'farmers', to: '/field_officer_monitor/$officerId/farmers' },
  { label: 'Activity', value: 'activity', to: '/field_officer_monitor/$officerId/activity' },
  { label: 'Tasks', value: 'tasks', to: '/field_officer_monitor/$officerId/tasks' },
] as const;

type TabValue = (typeof tabs)[number]['value'];

export function OfficerMonitorPage({ officerId }: { officerId: string }) {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const officerQuery = useMonitorOfficer(officerId);

  const activeTab =
    tabs.find((tab) => pathname.includes(`/field_officer_monitor/${officerId}/${tab.value}`))
      ?.value ?? 'overview';

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-6">
      <Button
        variant="ghost"
        size="sm"
        className="-ml-2 w-fit text-muted-foreground hover:text-foreground"
        asChild
      >
        <Link to="/field_officer_monitor">
          <ArrowLeftIcon className="size-4" />
          All officers
        </Link>
      </Button>

      <div className="flex flex-col gap-1">
        {officerQuery.isPending ? (
          <>
            <Skeleton className="h-8 w-56" />
            <Skeleton className="h-4 w-72" />
          </>
        ) : null}

        {officerQuery.isError ? (
          <p role="alert" className="text-sm text-destructive">
            {getApiErrorMessage(officerQuery.error, 'Could not load this field officer.')}
          </p>
        ) : null}

        {officerQuery.data ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="scroll-m-20 text-2xl font-semibold tracking-tight sm:text-3xl">
                {officerQuery.data.name}
              </h1>
              {officerQuery.data.banned ? <Badge variant="destructive">Banned</Badge> : null}
            </div>
            <p className="text-sm text-muted-foreground">{officerQuery.data.email}</p>
          </>
        ) : null}
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          const tab = tabs.find((item) => item.value === (value as TabValue));
          if (tab) {
            void navigate({ to: tab.to, params: { officerId } });
          }
        }}
        className="w-full"
      >
        <TabsList className="w-full justify-start overflow-x-auto md:overflow-visible">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value} className="shrink-0 md:flex-1">
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value={activeTab} className="mt-4 sm:mt-6">
          <Outlet />
        </TabsContent>
      </Tabs>
    </div>
  );
}
