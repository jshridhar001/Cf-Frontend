import {
  ClipboardList,
  MapPin,
  MapPinned,
  MoreHorizontal,
  Package,
  Phone,
  Sprout,
  SquarePen,
  Trash2,
  Truck,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import type { FamilySummary } from '@/features/family-profile/lib/to-family-view';
import type { FarmerProfileStats } from '@/features/farmer-profile/lib/to-profile-view';
import { cn } from '@/lib/utils';

function familyInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '');
  return letters.join('') || '?';
}

function DetailField({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="space-y-1.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm font-semibold tracking-tight">{value || '—'}</dd>
    </div>
  );
}

function FamilyActions({ name }: { name: string }) {
  return (
    <div className="flex shrink-0 items-center justify-start gap-2 md:justify-end">
      <Button type="button" variant="outline" size="sm" className="min-h-11 md:min-h-8">
        <SquarePen data-icon="inline-start" />
        Edit
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="min-h-11 min-w-11 md:size-8 md:min-h-8 md:min-w-8"
            aria-label={`More actions for ${name}`}
          >
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem variant="destructive">
            <Trash2 />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function StatTile({
  icon: Icon,
  label,
  value,
  caption,
}: {
  icon: typeof Package;
  label: string;
  value: string;
  caption?: string;
}) {
  return (
    <div className="min-w-0 rounded-xl bg-muted/40 px-3.5 py-3">
      <div className="flex items-center gap-1.5 text-muted-foreground">
        <Icon className="size-3.5 shrink-0" aria-hidden />
        <p className="text-[11px] font-medium tracking-wide uppercase">{label}</p>
      </div>
      <p className="mt-1.5 text-sm font-semibold tracking-tight tabular-nums">{value}</p>
      <p className="mt-0.5 min-h-3.5 text-[11px] leading-4 text-muted-foreground">{caption}</p>
    </div>
  );
}

function FamilyFacts({ family, stats }: { family: FamilySummary; stats: FarmerProfileStats }) {
  return (
    <PageCardContent className="space-y-6 md:space-y-8">
      <dl className="grid gap-5 sm:grid-cols-3 sm:gap-10">
        <DetailField label="Members" value={String(family.memberCount)} />
        <DetailField label="Primary grower" value={family.primaryName} />
        <DetailField label="Contract" value={stats.contractLabel} />
      </dl>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile
          icon={ClipboardList}
          label="Contracted"
          value={`${stats.contractedAcres} acres`}
          caption={`${stats.contractedExtraBags} extra bags`}
        />
        <StatTile
          icon={Package}
          label="Requisitioned"
          value={`${stats.requisitionedAcres} acres`}
          caption={`${stats.requisitionedExtraBags} extra bags`}
        />
        <StatTile
          icon={Truck}
          label="Dispatched"
          value={`${stats.dispatchedBags} bags`}
          caption={`${stats.inTransitBags} in transit · ${stats.receivedBags} received`}
        />
        <StatTile
          icon={Sprout}
          label="Fields registered"
          value={`${stats.fieldAcres} acres`}
          caption={`${stats.fieldCount} fields`}
        />
      </div>
    </PageCardContent>
  );
}

function IdentityMeta({ family }: { family: FamilySummary }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
      <span>Account #{family.accountNumber}</span>
      {family.mobileNumber ? (
        <>
          <span aria-hidden>·</span>
          <span className="inline-flex items-center gap-1.5">
            <Phone className="size-3.5" aria-hidden />
            {family.mobileNumber}
          </span>
        </>
      ) : null}
    </p>
  );
}

function PlaceMeta({ family }: { family: FamilySummary }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
      {family.station ? (
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="size-3.5 shrink-0" aria-hidden />
          {family.station}
        </span>
      ) : null}
      {family.village ? (
        <span className="inline-flex items-center gap-1.5">
          <MapPinned className="size-3.5 shrink-0" aria-hidden />
          {family.village}
        </span>
      ) : null}
      <span className="inline-flex items-center gap-1.5">
        <Users className="size-3.5 shrink-0" aria-hidden />
        {family.memberCount} {family.memberCount === 1 ? 'member' : 'members'}
      </span>
      <Badge variant="outline" className="border-primary/25 bg-primary/10 text-primary">
        Family
      </Badge>
    </div>
  );
}

export function FamilyDetailsCard({
  family,
  stats,
}: {
  family: FamilySummary;
  stats: FarmerProfileStats;
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);

  return (
    <PageCard>
      <div className="md:hidden">
        <PageCardHeader className="gap-2">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">
              {familyInitials(family.name)}
            </div>
            <div className="min-w-0">
              <h2 className="font-heading text-lg font-semibold tracking-tight text-balance">
                {family.name}
              </h2>
              <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="size-3.5 shrink-0" aria-hidden />
                <span className="truncate">{family.station ?? '—'}</span>
              </p>
              <Button
                type="button"
                variant="link"
                className="h-auto px-0 text-sm"
                aria-expanded={detailsOpen}
                onClick={() => setDetailsOpen((open) => !open)}
              >
                {detailsOpen ? 'View less' : 'View more'}
              </Button>
            </div>
          </div>
        </PageCardHeader>
        <div className={cn(detailsOpen ? 'block' : 'hidden')}>
          <PageCardContent className="space-y-5 pt-1 pb-5">
            <div className="space-y-3">
              <IdentityMeta family={family} />
              <PlaceMeta family={family} />
            </div>
            <FamilyActions name={family.name} />
          </PageCardContent>
          <Separator />
          <div className="pt-5">
            <FamilyFacts family={family} stats={stats} />
          </div>
        </div>
      </div>

      <div className="hidden md:block">
        <PageCardHeader className="pb-6">
          <div className="flex items-start justify-between gap-8">
            <div className="flex min-w-0 items-start gap-4">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-base font-semibold text-primary">
                {familyInitials(family.name)}
              </div>
              <div className="min-w-0 space-y-3 pt-0.5">
                <div className="space-y-1">
                  <h2 className="font-heading text-2xl font-semibold tracking-tight text-balance">
                    {family.name}
                  </h2>
                  <IdentityMeta family={family} />
                </div>
                <PlaceMeta family={family} />
              </div>
            </div>
            <FamilyActions name={family.name} />
          </div>
        </PageCardHeader>
        <Separator />
        <div className="pt-6">
          <FamilyFacts family={family} stats={stats} />
        </div>
      </div>
    </PageCard>
  );
}
