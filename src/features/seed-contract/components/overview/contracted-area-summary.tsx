import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardDescription, CardTitle } from '@/components/ui/card';
import {
  ContractedStatusAmounts,
  formatContractedAmount,
} from '@/features/seed-contract/components/overview/contracted-status-amounts';
import type { ContractedAreaAnalytics } from '@/features/seed-contract/lib/contracted-area';

const cards = [
  { label: 'Total contracted acres', unit: 'acres' },
  { label: 'Total contracted bags', unit: 'bags' },
] as const;

export function ContractedAreaSummary({ analytics }: { analytics: ContractedAreaAnalytics }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
      {cards.map((card) => (
        <PageCard key={card.unit}>
          <PageCardHeader>
            <CardDescription>{card.label}</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {formatContractedAmount(analytics.total, card.unit)}
            </CardTitle>
          </PageCardHeader>
          <PageCardContent>
            <ContractedStatusAmounts
              byStatus={analytics.byStatus}
              unit={card.unit}
              layout="stack"
            />
          </PageCardContent>
        </PageCard>
      ))}
    </div>
  );
}
