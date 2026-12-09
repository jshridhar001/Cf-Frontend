import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardDescription, CardTitle } from '@/components/ui/card';
import type { FieldOverviewAnalytics } from '@/features/field-operations/fields/lib/compute-field-overview-analytics';
import {
  acresLabel,
  fieldsLabel,
  formatAcresNumber,
} from '@/features/field-operations/fields/lib/format-acres';

type PipelineKpiCardsProps = {
  analytics: FieldOverviewAnalytics;
};

const gapCards = [
  {
    key: 'registeredNotPlanted' as const,
    label: 'Registered, not planted',
    hint: 'Fields on record with no plantation logged yet.',
  },
  {
    key: 'plantedNotRouged' as const,
    label: 'Planted, not rouged',
    hint: 'Planted acres waiting for a rouging entry.',
  },
  {
    key: 'rougedNoStripTests' as const,
    label: 'Rouged, no strip tests',
    hint: 'Rouged fields that still need a strip test group.',
  },
] as const;

const totalCards = [
  {
    key: 'registered' as const,
    label: 'All registered',
    hint: 'Total survey acres on the books.',
  },
  {
    key: 'planted' as const,
    label: 'Planted',
    hint: 'Fields with at least one plantation.',
  },
  {
    key: 'rouged' as const,
    label: 'Rouged',
    hint: 'Planted acres on fields with rouging logged.',
  },
] as const;

export function PipelineKpiCards({ analytics }: PipelineKpiCardsProps) {
  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        {gapCards.map((card) => {
          const totals = analytics[card.key];
          return (
            <PageCard key={card.key}>
              <PageCardHeader>
                <CardDescription>{card.label}</CardDescription>
                <CardTitle className="text-2xl tabular-nums sm:text-3xl">
                  {formatAcresNumber(totals.acres)}
                </CardTitle>
              </PageCardHeader>
              <PageCardContent className="flex flex-col gap-1">
                <p className="text-sm text-muted-foreground tabular-nums">
                  {acresLabel(totals.acres)} · {fieldsLabel(totals.fieldCount)}
                </p>
                <p className="text-xs text-muted-foreground">{card.hint}</p>
              </PageCardContent>
            </PageCard>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        {totalCards.map((card) => {
          const totals = analytics[card.key];
          return (
            <PageCard key={card.key}>
              <PageCardHeader>
                <CardDescription>{card.label}</CardDescription>
                <CardTitle className="text-xl tabular-nums sm:text-2xl">
                  {formatAcresNumber(totals.acres)}
                </CardTitle>
              </PageCardHeader>
              <PageCardContent className="flex flex-col gap-1">
                <p className="text-sm text-muted-foreground tabular-nums">
                  {fieldsLabel(totals.fieldCount)}
                </p>
                <p className="text-xs text-muted-foreground">{card.hint}</p>
              </PageCardContent>
            </PageCard>
          );
        })}
      </div>
    </div>
  );
}
