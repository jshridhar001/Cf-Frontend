import { Link, useRouterState } from '@tanstack/react-router';
import type { LucideIcon } from 'lucide-react';
import { Database, LayoutDashboard, Shield } from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/components/ui/sidebar';
import { useMe } from '@/features/auth/api/use-me';
import { canAccessAdminRoutes, homeLocationForRole } from '@/features/auth/lib/authorization';
import { dashboardModulesForRole, MASTER_REPORT_MODULES } from '@/features/dashboard/lib/modules';
import { BRAND_LOGO_SRC } from '@/lib/brand';
import { env } from '@/lib/env';

type AppPath = '/dashboard' | '/master' | '/access-control';

type NavItem = {
  title: string;
  url: AppPath;
  icon: LucideIcon;
};

const platformNavItems: NavItem[] = [
  {
    title: 'Dashboard',
    url: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    title: 'Master',
    url: '/master',
    icon: Database,
  },
  {
    title: 'Access Control',
    url: '/access-control',
    icon: Shield,
  },
];

const ADMIN_NAV_PATHS = new Set<AppPath>(['/master', '/access-control']);

function normalizePath(path: string) {
  if (path.length > 1 && path.endsWith('/')) return path.slice(0, -1);
  return path;
}

function isPathActive(pathname: string, url: string) {
  const current = normalizePath(pathname);
  const target = normalizePath(url);
  return current === target || current.startsWith(`${target}/`);
}

function NavMain() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { data: me } = useMe();
  const showAdminNav = canAccessAdminRoutes(me?.user.role);
  const modules = dashboardModulesForRole(me?.user.role);

  const navItems = platformNavItems.filter(
    (item) => !ADMIN_NAV_PATHS.has(item.url) || showAdminNav,
  );

  return (
    <>
      <SidebarGroup>
        <SidebarGroupLabel className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Platform
        </SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isPathActive(pathname, item.url);

              return (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
                    <Link to={item.url}>
                      <Icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>

      <SidebarGroup>
        <SidebarGroupLabel className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Modules
        </SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {modules.map((module) => {
              const Icon = module.icon;
              const active = module.to ? isPathActive(pathname, module.to) : false;

              if (!module.to) {
                return (
                  <SidebarMenuItem key={module.id}>
                    <SidebarMenuButton disabled tooltip={module.title}>
                      <Icon />
                      <span>{module.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              }

              return (
                <SidebarMenuItem key={module.id}>
                  <SidebarMenuButton asChild isActive={active} tooltip={module.title}>
                    <Link to={module.to}>
                      <Icon />
                      <span>{module.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>

      {showAdminNav ? (
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Master Reports
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {MASTER_REPORT_MODULES.map((module) => {
                const Icon = module.icon;
                const active = module.to ? isPathActive(pathname, module.to) : false;

                return (
                  <SidebarMenuItem key={module.id}>
                    {module.to ? (
                      <SidebarMenuButton asChild isActive={active} tooltip={module.title}>
                        <Link to={module.to}>
                          <Icon />
                          <span>{module.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    ) : (
                      <SidebarMenuButton disabled tooltip={module.title}>
                        <Icon />
                        <span>{module.title}</span>
                      </SidebarMenuButton>
                    )}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      ) : null}
    </>
  );
}

export function AppSidebar() {
  const { data: me } = useMe();
  const userName = me?.user?.name;
  const home = homeLocationForRole();

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link to={home.to}>
                <img
                  src={BRAND_LOGO_SRC}
                  alt={env.appName}
                  className="size-8 shrink-0 rounded-md"
                />
                <div className="grid min-w-0 flex-1 text-left leading-tight">
                  <span className="truncate font-heading text-sm tracking-tight">
                    <span className="font-semibold text-sidebar-foreground">{env.appName}</span>
                  </span>
                  {userName ? (
                    <span className="truncate text-xs text-muted-foreground" title={userName}>
                      {userName}
                    </span>
                  ) : null}
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <NavMain />
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  );
}
