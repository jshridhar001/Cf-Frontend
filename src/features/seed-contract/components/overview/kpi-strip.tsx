import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardDescription, CardTitle } from '@/components/ui/card';
import type { SeedContractAnalytics } from '@/features/seed-contract/lib/compute-seed-contract-analytics';
import { formatAcres, formatCount } from '@/features/seed-contract/lib/format-analytics';

type KpiCard = {
  label: string;
  value: string;
  detail: string;
};

export function KpiStrip({ analytics }: { analytics: SeedContractAnalytics }) {
  const { totals, extraBags } = analytics;

  const cards: KpiCard[] = [
    {
      label: 'Contracts',
      value: formatCount(totals.contracts),
      detail: `${formatCount(totals.approved)} approved · ${formatCount(totals.pending)} pending`,
    },
    {
      label: 'Rejected',
      value: formatCount(totals.rejected),
      detail: 'contracts - not in the totals above',
    },
    {
      label: 'Contracted acres',
      value: formatAcres(totals.acres),
      detail: `${formatCount(totals.varieties)} varieties · ${formatCount(totals.stations)} stations`,
    },
    {
      label: 'Farmers',
      value: formatCount(totals.farmers),
      detail: `${formatCount(totals.familyGroups)} family groups`,
    },
    {
      label: 'Extra bags',
      value: formatCount(extraBags.requested),
      detail: `${formatCount(extraBags.contracts)} bag contracts · ${formatCount(extraBags.scheduled)} scheduled`,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
      {cards.map((card) => (
        <PageCard key={card.label} className="gap-2 sm:gap-3">
          <PageCardHeader>
            <CardDescription>{card.label}</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{card.value}</CardTitle>
          </PageCardHeader>
          <PageCardContent>
            <p className="text-xs text-muted-foreground sm:text-sm">{card.detail}</p>
          </PageCardContent>
        </PageCard>
      ))}
    </div>
  );
}
