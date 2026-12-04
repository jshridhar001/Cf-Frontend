import { Link, useRouterState } from '@tanstack/react-router';
import { ClipboardList, FileText, type LucideIcon, Sprout, Truck } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { ProfileKind } from '@/features/farmers/profile/types';
import { cn } from '@/lib/utils';

export const PROFILE_TAB_VALUES = [
  'seed-contract',
  'seed-requisition',
  'seed-dispatch',
  'seed-and-fields',
] as const;

export type ProfileTabValue = (typeof PROFILE_TAB_VALUES)[number];

type TabDefinition = {
  value: ProfileTabValue;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  farmerTo:
    | '/farmers/$id/seed-contract'
    | '/farmers/$id/seed-requisition'
    | '/farmers/$id/seed-dispatch'
    | '/farmers/$id/seed-and-fields';
  familyTo:
    | '/families/$id/seed-contract'
    | '/families/$id/seed-requisition'
    | '/families/$id/seed-dispatch'
    | '/families/$id/seed-and-fields';
};

const TABS: readonly TabDefinition[] = [
  {
    value: 'seed-contract',
    label: 'Seed contract',
    shortLabel: 'Contracts',
    icon: FileText,
    farmerTo: '/farmers/$id/seed-contract',
    familyTo: '/families/$id/seed-contract',
  },
  {
    value: 'seed-requisition',
    label: 'Seed requisition',
    shortLabel: 'Requisitions',
    icon: ClipboardList,
    farmerTo: '/farmers/$id/seed-requisition',
    familyTo: '/families/$id/seed-requisition',
  },
  {
    value: 'seed-dispatch',
    label: 'Seed dispatch',
    shortLabel: 'Dispatch',
    icon: Truck,
    farmerTo: '/farmers/$id/seed-dispatch',
    familyTo: '/families/$id/seed-dispatch',
  },
  {
    value: 'seed-and-fields',
    label: 'Seed & fields',
    shortLabel: 'Seed & fields',
    icon: Sprout,
    farmerTo: '/farmers/$id/seed-and-fields',
    familyTo: '/families/$id/seed-and-fields',
  },
];

export function ProfileTabsNav({
  kind,
  id,
  counts,
}: {
  kind: ProfileKind;
  id: string;
  counts: Partial<Record<ProfileTabValue, number>>;
}) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const base = kind === 'farmer' ? `/farmers/${id}` : `/families/${id}`;
  const listRef = useRef<HTMLDivElement>(null);

  const activeValue = TABS.find((tab) => pathname.startsWith(`${base}/${tab.value}`))?.value;

  // Keep the active tab in view on narrow screens after navigating.
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-run only when the active tab changes
  useEffect(() => {
    const active = listRef.current?.querySelector<HTMLElement>('[aria-current="page"]');
    active?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [activeValue]);

  return (
    <nav
      aria-label="Profile sections"
      className="sticky top-[-1rem] z-10 -mx-4 border-b bg-background/85 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/70 sm:top-[-1.5rem] sm:-mx-6 sm:px-6"
    >
      <div
        ref={listRef}
        className="flex snap-x gap-1 overflow-x-auto [&::-webkit-scrollbar]:hidden"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = tab.value === activeValue;
          const count = counts[tab.value];
          const linkClass = cn(
            'relative inline-flex h-12 shrink-0 snap-start items-center gap-2 px-3 text-sm font-medium whitespace-nowrap transition-colors focus-visible:rounded-lg focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none md:flex-1 md:justify-center',
            "after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-primary after:transition-opacity after:content-['']",
            active
              ? 'text-foreground after:opacity-100'
              : 'text-muted-foreground after:opacity-0 hover:text-foreground',
          );
          const content = (
            <>
              <Icon className={cn('size-4', active && 'text-primary')} aria-hidden />
              <span className="md:hidden">{tab.shortLabel}</span>
              <span className="hidden md:inline">{tab.label}</span>
              {count != null ? (
                <span
                  className={cn(
                    'min-w-5 rounded-full px-1.5 text-center text-xs tabular-nums',
                    active ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground',
                  )}
                >
                  {count}
                </span>
              ) : null}
            </>
          );

          return kind === 'farmer' ? (
            <Link
              key={tab.value}
              to={tab.farmerTo}
              params={{ id }}
              aria-current={active ? 'page' : undefined}
              className={linkClass}
            >
              {content}
            </Link>
          ) : (
            <Link
              key={tab.value}
              to={tab.familyTo}
              params={{ id }}
              aria-current={active ? 'page' : undefined}
              className={linkClass}
            >
              {content}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
