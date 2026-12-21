import {
  createFileRoute,
  Outlet,
  redirect,
  useNavigate,
  useRouterState,
} from '@tanstack/react-router';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { meQueryOptions } from '@/features/auth/api/use-me';
import { canAccessAdminRoutes } from '@/features/auth/lib/authorization';
import { throwRedirectHome } from '@/features/auth/lib/home-redirect';

export const Route = createFileRoute('/_authenticated/master')({
  beforeLoad: async ({ context, location }) => {
    const me = await context.queryClient.ensureQueryData(meQueryOptions());

    if (!canAccessAdminRoutes(me?.user.role)) {
      throwRedirectHome(me?.user.role, me?.user.id);
    }

    if (location.pathname === '/master' || location.pathname === '/master/') {
      throw redirect({ to: '/master/farmers' });
    }
  },
  component: MasterLayout,
});

const tabs = [
  { label: 'Farmers', value: 'farmers', to: '/master/farmers' },
  { label: 'Addresses', value: 'addresses', to: '/master/addresses' },
  { label: 'Varieties', value: 'varieties', to: '/master/varieties' },
  { label: 'Facilities', value: 'facilities', to: '/master/facilities' },
  { label: 'Seed Sizes', value: 'seed-sizes', to: '/master/seed-sizes' },
  { label: 'Generations', value: 'generations', to: '/master/generations' },
  { label: 'Tuber Sizes', value: 'tuber-sizes', to: '/master/tuber-sizes' },
  { label: 'Task Schedule', value: 'task-schedule', to: '/master/task-schedule' },
] as const;

type TabValue = (typeof tabs)[number]['value'];

function MasterLayout() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isFacilityPage = useRouterState({
    select: (s) =>
      s.matches.some((match) => match.routeId === '/_authenticated/master/facilities_/$id'),
  });

  const activeTab =
    tabs.find((tab) => pathname === tab.to || pathname.startsWith(`${tab.to}/`))?.value ??
    'farmers';

  if (isFacilityPage) {
    return <Outlet />;
  }

  return (
    <Tabs
      value={activeTab}
      onValueChange={(value) => {
        const tab = tabs.find((t) => t.value === (value as TabValue));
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
  );
}
