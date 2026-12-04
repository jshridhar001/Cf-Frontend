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
import {
  FAMILY_DISPATCHES,
  FAMILY_FIELDS,
  FAMILY_MEMBERS,
  familyApprovedRequisitionCount,
  familyBagsReceived,
  familyContractLabel,
  familyDeliveredDispatchCount,
  familyFieldAcres,
  familyRequisitionCount,
  SAMPLE_FAMILY,
} from '@/features/family-profile/data/sample-family';
import { cn } from '@/lib/utils';

function familyInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '');
  return letters.join('') || '?';
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm font-semibold tracking-tight">{value}</dd>
    </div>
  );
}

function FamilyActions() {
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
            aria-label={`More actions for ${SAMPLE_FAMILY.name}`}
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

function FamilyFacts() {
  const requisitions = familyRequisitionCount();
  const approved = familyApprovedRequisitionCount();
  const delivered = familyDeliveredDispatchCount();
  const primary = FAMILY_MEMBERS[0];

  return (
    <PageCardContent className="space-y-6 md:space-y-8">
      <dl className="grid gap-5 sm:grid-cols-3 sm:gap-10">
        <DetailField label="Members" value={String(FAMILY_MEMBERS.length)} />
        <DetailField label="Primary grower" value={primary?.name ?? '—'} />
        <DetailField label="Contract" value={familyContractLabel()} />
      </dl>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile icon={Package} label="Seed bags received" value={String(familyBagsReceived())} />
        <StatTile
          icon={ClipboardList}
          label="Seed requisitions"
          value={String(requisitions)}
          caption={`${approved} approved`}
        />
        <StatTile
          icon={Truck}
          label="Seed dispatches"
          value={String(FAMILY_DISPATCHES.length)}
          caption={`${delivered} delivered`}
        />
        <StatTile
          icon={Sprout}
          label="Fields planted"
          value={String(FAMILY_FIELDS.length)}
          caption={`${familyFieldAcres()} acres`}
        />
      </div>
    </PageCardContent>
  );
}

function IdentityMeta() {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
      <span>Account #{SAMPLE_FAMILY.accountNumber}</span>
      <span aria-hidden>·</span>
      <span className="inline-flex items-center gap-1.5">
        <Phone className="size-3.5" aria-hidden />
        {SAMPLE_FAMILY.mobileNumber}
      </span>
    </p>
  );
}

function PlaceMeta() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <MapPin className="size-3.5 shrink-0" aria-hidden />
        {SAMPLE_FAMILY.station}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <MapPinned className="size-3.5 shrink-0" aria-hidden />
        {SAMPLE_FAMILY.village}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Users className="size-3.5 shrink-0" aria-hidden />
        {FAMILY_MEMBERS.length} members
      </span>
      <Badge variant="outline" className="border-primary/25 bg-primary/10 text-primary">
        Family
      </Badge>
    </div>
  );
}

export function FamilyDetailsCard() {
  const [detailsOpen, setDetailsOpen] = useState(false);

  return (
    <PageCard>
      <div className="md:hidden">
        <PageCardHeader className="gap-2">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">
              {familyInitials(SAMPLE_FAMILY.name)}
            </div>
            <div className="min-w-0">
              <h2 className="font-heading text-lg font-semibold tracking-tight text-balance">
                {SAMPLE_FAMILY.name}
              </h2>
              <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="size-3.5 shrink-0" aria-hidden />
                <span className="truncate">{SAMPLE_FAMILY.station}</span>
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
              <IdentityMeta />
              <PlaceMeta />
            </div>
            <FamilyActions />
          </PageCardContent>
          <Separator />
          <div className="pt-5">
            <FamilyFacts />
          </div>
        </div>
      </div>

      <div className="hidden md:block">
        <PageCardHeader className="pb-6">
          <div className="flex items-start justify-between gap-8">
            <div className="flex min-w-0 items-start gap-4">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-base font-semibold text-primary">
                {familyInitials(SAMPLE_FAMILY.name)}
              </div>
              <div className="min-w-0 space-y-3 pt-0.5">
                <div className="space-y-1">
                  <h2 className="font-heading text-2xl font-semibold tracking-tight text-balance">
                    {SAMPLE_FAMILY.name}
                  </h2>
                  <IdentityMeta />
                </div>
                <PlaceMeta />
              </div>
            </div>
            <FamilyActions />
          </div>
        </PageCardHeader>
        <Separator />
        <div className="pt-6">
          <FamilyFacts />
        </div>
      </div>
    </PageCard>
  );
}
