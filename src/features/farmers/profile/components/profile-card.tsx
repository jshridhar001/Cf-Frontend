import { ClipboardList, type LucideIcon, Package, Sprout, Truck } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ProfileAvatar } from '@/features/farmers/profile/components/profile-primitives';
import {
  formatAcres,
  formatBags,
  type ProfileStats,
} from '@/features/farmers/profile/lib/profile-stats';
import { cn } from '@/lib/utils';

export function DetailField({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="min-w-0 space-y-1.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="truncate text-sm font-semibold tracking-tight">{value}</dd>
    </div>
  );
}

function StatTile({
  icon: Icon,
  label,
  value,
  caption,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  caption?: string;
}) {
  return (
    <div className="min-w-0 rounded-2xl bg-muted/50 px-4 py-4">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icon className="size-4 shrink-0" aria-hidden />
        <p className="text-sm leading-5">{label}</p>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
      <p className="mt-1 min-h-4 text-xs text-muted-foreground">{caption}</p>
    </div>
  );
}

export function ProfileStatTiles({ stats, loading }: { stats: ProfileStats; loading?: boolean }) {
  const t = (value: string) => (loading ? '—' : value);
  const c = (value: string) => (loading ? undefined : value);
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <StatTile
        icon={Package}
        label="Seed bags received"
        value={t(formatBags(stats.dispatches.deliveredBags))}
        caption={c(`${formatBags(stats.dispatches.dispatchedBags)} dispatched`)}
      />
      <StatTile
        icon={ClipboardList}
        label="Seed requisitions"
        value={t(String(stats.requisitions.total))}
        caption={c(`${stats.requisitions.approved} approved`)}
      />
      <StatTile
        icon={Truck}
        label="Seed dispatches"
        value={t(String(stats.dispatches.total))}
        caption={c(`${stats.dispatches.inTransit} in transit`)}
      />
      <StatTile
        icon={Sprout}
        label="Fields planted"
        value={t(String(stats.fields.count))}
        caption={c(`${formatAcres(stats.fields.acres)} acres`)}
      />
    </div>
  );
}

export function ProfileFacts({
  details,
  stats,
  loading,
}: {
  details: { label: string; value: ReactNode }[];
  stats: ProfileStats;
  loading?: boolean;
}) {
  return (
    <PageCardContent className="space-y-6 md:space-y-8">
      <dl className="grid gap-5 sm:grid-cols-3 sm:gap-10">
        {details.map((detail) => (
          <DetailField key={detail.label} label={detail.label} value={detail.value} />
        ))}
      </dl>
      <ProfileStatTiles stats={stats} loading={loading} />
    </PageCardContent>
  );
}

/**
 * The profile header card: avatar + identity on top, details and stat tiles below.
 * On mobile only name and station show until "View more" is tapped (as in the legacy page).
 */
export function ProfileCard({
  name,
  title,
  subtitle,
  primaryMeta,
  secondaryMeta,
  actions,
  facts,
}: {
  name: string;
  title: ReactNode;
  subtitle: ReactNode;
  primaryMeta?: ReactNode;
  secondaryMeta?: ReactNode;
  actions?: ReactNode;
  facts: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <PageCard>
      <PageCardHeader className="gap-2 md:pb-6">
        <div className="flex items-start justify-between gap-8">
          <div className="flex min-w-0 items-start gap-3 md:gap-4">
            <ProfileAvatar name={name} size="lg" />
            <div className="min-w-0 space-y-1 md:space-y-3 md:pt-0.5">
              <div className="space-y-1">
                <h1 className="font-heading text-lg font-semibold tracking-tight text-balance md:text-2xl">
                  {title}
                </h1>
                <div className={cn('md:block', open ? 'block' : 'hidden')}>{subtitle}</div>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                {primaryMeta}
                <div
                  className={cn(
                    'flex-wrap items-center gap-x-4 gap-y-2 md:flex',
                    open ? 'flex' : 'hidden',
                  )}
                >
                  {secondaryMeta}
                </div>
              </div>
              <Button
                type="button"
                variant="link"
                className="h-auto px-0 text-sm md:hidden"
                aria-expanded={open}
                onClick={() => setOpen((value) => !value)}
              >
                {open ? 'View less' : 'View more'}
              </Button>
            </div>
          </div>
          {actions ? <div className="hidden shrink-0 md:block">{actions}</div> : null}
        </div>
      </PageCardHeader>
      <div className={cn('md:block', open ? 'block' : 'hidden')}>
        {actions ? <div className="px-4 pb-5 md:hidden">{actions}</div> : null}
        <Separator />
        <div className="pt-5 md:pt-6">{facts}</div>
      </div>
    </PageCard>
  );
}
