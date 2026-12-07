import { Link, useRouterState } from '@tanstack/react-router';
import { Loader2, LogOut, Moon, Sun, User } from 'lucide-react';
import { Fragment, useSyncExternalStore } from 'react';
import { useTheme } from '@/components/theme-provider';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useLogout } from '@/features/auth/api/use-logout';
import { useMe } from '@/features/auth/api/use-me';
import { isFieldOfficerRole } from '@/features/auth/lib/authorization';
import { useMonitorOfficer } from '@/features/field-officer-monitor/api/use-monitor-officer';
import { buildBreadcrumbs, fieldOfficerMonitorOfficerId } from '@/lib/breadcrumbs';
import { env } from '@/lib/env';
import { cn } from '@/lib/utils';

function getInitials(name?: string) {
  if (!name) return '?';
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function useResolvedThemeMode() {
  const { theme, resolvedTheme } = useTheme();

  if (theme === 'light' || theme === 'dark') {
    return theme;
  }

  return resolvedTheme === 'dark' ? 'dark' : 'light';
}

function ThemeToggle() {
  const { setTheme } = useTheme();
  const isClient = useIsClient();
  const resolvedMode = useResolvedThemeMode();

  if (!isClient) {
    return (
      <Button
        variant="ghost"
        size="icon"
        disabled
        aria-label="Theme"
        className="min-h-11 min-w-11 md:min-h-9 md:min-w-9"
      >
        <Sun className="h-4 w-4 text-muted-foreground" />
      </Button>
    );
  }

  const isDark = resolvedMode === 'dark';

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="min-h-11 min-w-11 text-muted-foreground hover:bg-accent hover:text-accent-foreground md:min-h-9 md:min-w-9"
              aria-label="Change theme"
            >
              {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent side="bottom">Theme</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuLabel>Appearance</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup
          value={resolvedMode}
          onValueChange={(value) => {
            if (value === 'light' || value === 'dark') setTheme(value);
          }}
        >
          <DropdownMenuRadioItem value="light">
            <Sun className="mr-2 h-4 w-4" />
            Light
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark">
            <Moon className="mr-2 h-4 w-4" />
            Dark
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AppTopbar() {
  const { data: me } = useMe();
  const user = me?.user;
  const { mutate: logout, isPending: isLoggingOut } = useLogout();
  const hideBreadcrumbs = isFieldOfficerRole(user?.role);

  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const monitorOfficerId = fieldOfficerMonitorOfficerId(pathname);
  const { data: monitorOfficer } = useMonitorOfficer(
    monitorOfficerId ?? '',
    Boolean(monitorOfficerId) && !hideBreadcrumbs,
  );
  const breadcrumbs = hideBreadcrumbs
    ? []
    : buildBreadcrumbs(
        pathname,
        monitorOfficerId && monitorOfficer?.name
          ? { segmentLabels: { [monitorOfficerId]: monitorOfficer.name } }
          : undefined,
      );

  return (
    <header className={cn('flex h-14 shrink-0 items-center border-b bg-background px-4')}>
      <div className="flex min-w-0 flex-1 items-center gap-1">
        <SidebarTrigger className="-ml-1 min-h-11 min-w-11 md:min-h-8 md:min-w-8" />
        {!hideBreadcrumbs ? (
          <>
            <div
              aria-hidden="true"
              className="mx-2 h-6 w-px shrink-0 rounded-full bg-muted-foreground/25"
            />
            <Breadcrumb className="min-w-0">
              <BreadcrumbList className="flex-nowrap overflow-hidden font-heading tracking-tight">
                {breadcrumbs.map((crumb, index) => (
                  <Fragment key={crumb.href}>
                    {index > 0 ? <BreadcrumbSeparator className="shrink-0" /> : null}
                    <BreadcrumbItem className="min-w-0">
                      {crumb.isCurrent ? (
                        <BreadcrumbPage
                          className="truncate font-semibold text-foreground"
                          title={crumb.label}
                        >
                          {crumb.label}
                        </BreadcrumbPage>
                      ) : (
                        <BreadcrumbLink asChild className="truncate">
                          <Link to={crumb.href as never} title={crumb.label}>
                            {crumb.label}
                          </Link>
                        </BreadcrumbLink>
                      )}
                    </BreadcrumbItem>
                  </Fragment>
                ))}
              </BreadcrumbList>
            </Breadcrumb>
          </>
        ) : null}
        {env.isDevelopment ? (
          <Badge className="ml-2 shrink-0 border-transparent bg-amber-500 font-medium text-white dark:bg-amber-400 dark:text-amber-950">
            Development
          </Badge>
        ) : null}
      </div>

      <div className="ml-3 flex shrink-0 items-center gap-2">
        <ThemeToggle />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="h-9 min-h-11 gap-2 rounded-md px-2 hover:bg-accent hover:text-accent-foreground md:min-h-9"
            >
              <Avatar className="h-7 w-7">
                <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                  {getInitials(user?.name)}
                </AvatarFallback>
              </Avatar>
              <span className="hidden max-w-24 truncate text-sm font-medium lg:inline">
                {user?.name ?? 'User'}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col gap-1">
                <p className="text-sm font-medium">{user?.name ?? 'User'}</p>
                {user?.email ? <p className="text-xs text-muted-foreground">{user.email}</p> : null}
                {user?.role ? (
                  <Badge variant="secondary" className="mt-1 w-fit">
                    {user.role}
                  </Badge>
                ) : null}
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem disabled>
                <User className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              disabled={isLoggingOut}
              onClick={() => logout()}
            >
              {isLoggingOut ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="mr-2 h-4 w-4" />
              )}
              {isLoggingOut ? 'Signing out…' : 'Log out'}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
