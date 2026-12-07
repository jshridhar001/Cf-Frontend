import { Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const tabs = [
  { label: 'Overview', value: 'overview', to: '/transfer_stock/overview' },
  { label: 'Data entries', value: 'data-entries', to: '/transfer_stock/data-entries' },
  { label: 'Report', value: 'report', to: '/transfer_stock/report' },
] as const;

type TabValue = (typeof tabs)[number]['value'];

export function TransferStockPage() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const isCreate =
    pathname === '/transfer_stock/create' || pathname === '/transfer_stock/create/';
  const isDetail =
    /^\/transfer_stock\/(?!overview$|data-entries$|report$|create$)[^/]+\/?$/.test(pathname);

  if (isCreate || isDetail) {
    return <Outlet />;
  }

  const activeTab =
    tabs.find((tab) => pathname === tab.to || pathname.startsWith(`${tab.to}/`))?.value ??
    'overview';

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-6">
      <h1 className="scroll-m-20 text-2xl font-semibold tracking-tight sm:text-3xl">
        Transfer Stock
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
