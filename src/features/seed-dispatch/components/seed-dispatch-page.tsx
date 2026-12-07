import { Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const tabs = [
  { label: 'Overview', value: 'overview', to: '/seed_dispatch/overview' },
  {
    label: 'Awaiting Dispatch',
    value: 'awaiting-dispatch',
    to: '/seed_dispatch/awaiting-dispatch',
  },
  { label: 'Data entries', value: 'data-entries', to: '/seed_dispatch/data-entries' },
  { label: 'Report', value: 'report', to: '/seed_dispatch/report' },
] as const;

type TabValue = (typeof tabs)[number]['value'];

export function SeedDispatchPage() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const isCreate = pathname === '/seed_dispatch/create' || pathname === '/seed_dispatch/create/';
  if (isCreate) {
    return <Outlet />;
  }

  const activeTab =
    tabs.find((tab) => pathname === tab.to || pathname.startsWith(`${tab.to}/`))?.value ??
    'overview';

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-6">
      <h1 className="scroll-m-20 text-2xl font-semibold tracking-tight sm:text-3xl">
        Seed Dispatch
      </h1>

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          const tab = tabs.find((item) => item.value === (value as TabValue));
          if (tab) {
            void navigate({ to: tab.to });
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
        <TabsContent value={activeTab}>
          <Outlet />
        </TabsContent>
      </Tabs>
    </div>
  );
}
