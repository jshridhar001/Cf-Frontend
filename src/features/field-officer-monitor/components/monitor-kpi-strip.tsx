import { Card, CardContent } from '@/components/ui/card';
import type { FieldSummary } from '@/features/field-officer-dashboard/types';
import { formatAcres } from '@/features/field-officer-monitor/lib/format';
import { cn } from '@/lib/utils';

type KpiItem = {
  label: string;
  value: string;
  hint?: string;
};

function buildKpis(summary: FieldSummary): KpiItem[] {
  return [
    {
      label: 'Fields',
      value: String(summary.fieldCount),
      hint: `${formatAcres(summary.fieldAcres)} acres`,
    },
    {
      label: 'Plantation',
      value: String(summary.plantation.count),
      hint: `${formatAcres(summary.plantation.acres)} acres`,
    },
    {
      label: 'Irrigation',
      value: String(summary.irrigation.count),
      hint: 'Entries logged',
    },
    {
      label: 'Rouging',
      value: String(summary.rouging.count),
      hint: 'Entries logged',
    },
    {
      label: 'Strip test pre',
      value: String(summary.stripTestPre.count),
      hint: 'Entries logged',
    },
    {
      label: 'Dehaulming',
      value: String(summary.dehaulming.count),
      hint: 'Entries logged',
    },
    {
      label: 'Strip test post',
      value: String(summary.stripTestPost.count),
      hint: 'Entries logged',
    },
  ];
}

export function MonitorKpiStrip({
  summary,
  className,
}: {
  summary: FieldSummary;
  className?: string;
}) {
  const kpis = buildKpis(summary);

  return (
    <div
      className={cn(
        '-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 snap-x snap-mandatory sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0 xl:grid-cols-7',
        className,
      )}
    >
      {kpis.map((kpi) => (
        <Card
          key={kpi.label}
          className="min-w-[8.5rem] shrink-0 snap-start border-border/80 shadow-none sm:min-w-0"
        >
          <CardContent className="flex flex-col gap-1 p-4">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {kpi.label}
            </p>
            <p className="font-heading text-2xl font-semibold tracking-tight tabular-nums">
              {kpi.value}
            </p>
            {kpi.hint ? (
              <p className="text-xs text-muted-foreground tabular-nums">{kpi.hint}</p>
            ) : null}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
