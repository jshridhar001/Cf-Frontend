import { Crown, MapPin, Users } from 'lucide-react';
import { PageCard } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import type { FamilyProfile } from '@/features/farmers/profile/api/use-profile-farmers';
import { MetaItem, ProfileAvatar } from '@/features/farmers/profile/components/profile-primitives';

export function FamilyProfileHeader({ family }: { family: FamilyProfile }) {
  const primary = family.members.find((member) => member.accountType === 'FAMILY_PRIMARY');
  const memberLabel = `${family.members.length} ${family.members.length === 1 ? 'member' : 'members'}`;

  return (
    <PageCard className="gap-0 overflow-hidden py-0 sm:py-0">
      <div className="bg-linear-to-br from-primary/10 via-primary/5 to-transparent px-4 py-5 sm:px-6 sm:py-6">
        <div className="flex items-start gap-4 sm:gap-5">
          <ProfileAvatar name={family.name} size="lg" />
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <div className="min-w-0">
              <h1 className="font-heading text-xl leading-tight font-semibold tracking-tight text-balance sm:text-3xl">
                {family.name}
              </h1>
              {family.accountNumber ? (
                <p className="mt-1 text-sm text-muted-foreground">
                  Family account{' '}
                  <span className="font-medium text-foreground">#{family.accountNumber}</span>
                </p>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="border-primary/25 bg-primary/10 text-primary">
                <Users data-icon="inline-start" />
                Family
              </Badge>
              <Badge variant="outline" className="bg-background/60">
                {memberLabel}
              </Badge>
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-x-6 sm:gap-y-2">
          {family.station?.name ? <MetaItem icon={MapPin}>{family.station.name}</MetaItem> : null}
          {primary ? <MetaItem icon={Crown}>Headed by {primary.name}</MetaItem> : null}
        </div>
      </div>
    </PageCard>
  );
}
