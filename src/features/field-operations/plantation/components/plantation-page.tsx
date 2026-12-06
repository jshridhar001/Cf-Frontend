import { Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import { HistoryBackButton } from '@/components/history-back-button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useActivityPageTabs } from '@/features/field-operations/lib/use-activity-page-tabs';

const tabs = [
  { label: 'Overview', value: 'overview', to: '/field_operations/plantation/overview' },
  { label: 'Data entries', value: 'data-entries', to: '/field_operations/plantation/data-entries' },
  { label: 'Report', value: 'report', to: '/field_operations/plantation/report' },
] as const;

type TabValue = (typeof tabs)[number]['value'];

export function PlantationPage() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const activeTab =
    tabs.find((tab) => pathname === tab.to || pathname.startsWith(`${tab.to}/`))?.value ??
    'overview';

  const { visibleTabs, showTabList } = useActivityPageTabs({ tabs, activeTab });

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-6">
      <HistoryBackButton />
      <h1 className="scroll-m-20 text-2xl font-semibold tracking-tight sm:text-3xl">Plantation</h1>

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
        {showTabList ? (
          <TabsList className="w-full justify-start overflow-x-auto md:overflow-visible">
            {visibleTabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} className="shrink-0 md:flex-1">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        ) : null}
        <TabsContent value={activeTab}>
          <Outlet />
        </TabsContent>
      </Tabs>
    </div>
  );
}
