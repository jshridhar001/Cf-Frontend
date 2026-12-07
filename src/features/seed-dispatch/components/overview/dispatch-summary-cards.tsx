import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardDescription, CardTitle } from '@/components/ui/card';
import type { DispatchOverviewSummary } from '@/features/seed-dispatch/lib/dispatch-summary';

const CARDS = [
  {
    key: 'contracted',
    label: 'Total contracted',
  },
  {
    key: 'requested',
    label: 'Total requested',
  },
  {
    key: 'dispatched',
    label: 'Total dispatched',
  },
  {
    key: 'awaiting',
    label: 'Awaiting Dispatch',
  },
] as const;

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="truncate text-lg font-medium tabular-nums">{value}</p>
    </div>
  );
}

export function DispatchSummaryCards({ summary }: { summary: DispatchOverviewSummary }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
      {CARDS.map((card) => {
        const quantities = summary[card.key];
        return (
          <PageCard key={card.key}>
            <PageCardHeader>
              <CardDescription>{card.label}</CardDescription>
              {card.key === 'awaiting' && quantities.lotCount != null ? (
                <CardTitle className="text-sm font-normal text-muted-foreground">
                  {quantities.lotCount}{' '}
                  {quantities.lotCount === 1 ? 'approved lot' : 'approved lots'} remaining
                </CardTitle>
              ) : null}
            </PageCardHeader>
            <PageCardContent className="grid grid-cols-2 gap-3">
              <Metric label="Bags" value={String(quantities.bags)} />
              <Metric label="Acres" value={quantities.acres} />
            </PageCardContent>
          </PageCard>
        );
      })}
    </div>
  );
}
