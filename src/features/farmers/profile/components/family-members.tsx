import { Link } from '@tanstack/react-router';
import { ChevronRight, Phone } from 'lucide-react';
import { useMemo } from 'react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { CardDescription, CardTitle } from '@/components/ui/card';
import {
  ProfileAvatar,
  StatusPill,
} from '@/features/farmers/profile/components/profile-primitives';
import { formatBags } from '@/features/farmers/profile/lib/profile-stats';
import { type Farmer, formatFarmerStatus } from '@/features/master/farmers/types';
import type { SeedContract } from '@/features/seed-contract/types';

function memberTotals(contracts: SeedContract[]) {
  const totals = new Map<string, { contracts: number; bags: number }>();
  for (const contract of contracts) {
    const current = totals.get(contract.farmer.id) ?? { contracts: 0, bags: 0 };
    current.contracts += 1;
    current.bags += contract.requestedBags ?? 0;
    totals.set(contract.farmer.id, current);
  }
  return totals;
}

export function FamilyMembers({
  members,
  contracts,
}: {
  members: Farmer[];
  contracts: SeedContract[];
}) {
  const totals = useMemo(() => memberTotals(contracts), [contracts]);

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle className="font-heading text-lg">Members</CardTitle>
        <CardDescription>
          {members.length} {members.length === 1 ? 'farmer' : 'farmers'} in this family. Open a
          member for their individual profile.
        </CardDescription>
      </PageCardHeader>
      <PageCardContent>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {members.map((member) => {
            const total = totals.get(member.id) ?? { contracts: 0, bags: 0 };
            return (
              <li key={member.id}>
                <Link
                  to="/farmers/$id"
                  params={{ id: member.id }}
                  className="group flex h-full min-h-20 items-center gap-3 rounded-2xl border bg-background p-3.5 transition-colors outline-none hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  <ProfileAvatar name={member.name} size="md" />
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <div className="flex min-w-0 items-center gap-2">
                      <p className="truncate font-medium">{member.name}</p>
                      {member.accountType === 'FAMILY_PRIMARY' ? (
                        <Badge
                          variant="outline"
                          className="border-primary/25 bg-primary/10 text-primary"
                        >
                          Primary
                        </Badge>
                      ) : null}
                    </div>
                    <p className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>#{member.accountNumber}</span>
                      <span aria-hidden>·</span>
                      <Phone className="size-3" aria-hidden />
                      <span className="truncate">{member.mobileNumber}</span>
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <StatusPill active={member.status === 'ACTIVE'}>
                        {formatFarmerStatus(member.status)}
                      </StatusPill>
                      <span className="tabular-nums">
                        {total.contracts} {total.contracts === 1 ? 'contract' : 'contracts'} ·{' '}
                        {formatBags(total.bags)} bags
                      </span>
                    </div>
                  </div>
                  <ChevronRight
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </PageCardContent>
    </PageCard>
  );
}
