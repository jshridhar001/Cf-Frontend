import { Link } from '@tanstack/react-router';
import { Card, CardContent } from '@/components/ui/card';
import type { FieldSummary } from '@/features/field-officer-dashboard/types';
import { cn } from '@/lib/utils';

type KpiItem = {
  label: string;
  value: string;
  hint?: string;
  to:
    | '/field_operations/plantation/data-entries'
    | '/field_operations/irrigation/data-entries'
    | '/field_operations/rouging/data-entries'
    | '/field_operations/strip-test-pre-dehaulming/data-entries'
    | '/field_operations/dehaulming/data-entries'
    | '/field_operations/strip-test-post-dehaulming/data-entries';
};

function formatAcres(acres: string) {
  const parsed = Number(acres);
  if (Number.isNaN(parsed)) return acres;
  return parsed.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 3,
  });
}

function buildKpis(summary: FieldSummary): KpiItem[] {
  return [
    {
      label: 'Plantation',
      value: String(summary.plantation.count),
      hint: `${formatAcres(summary.plantation.acres)} acres`,
      to: '/field_operations/plantation/data-entries',
    },
    {
      label: 'Irrigation',
      value: String(summary.irrigation.count),
      hint: 'Entries logged',
      to: '/field_operations/irrigation/data-entries',
    },
    {
      label: 'Rouging',
      value: String(summary.rouging.count),
      hint: 'Entries logged',
      to: '/field_operations/rouging/data-entries',
    },
    {
      label: 'Strip test pre',
      value: String(summary.stripTestPre.count),
      hint: 'Entries logged',
      to: '/field_operations/strip-test-pre-dehaulming/data-entries',
    },
    {
      label: 'Dehaulming',
      value: String(summary.dehaulming.count),
      hint: 'Entries logged',
      to: '/field_operations/dehaulming/data-entries',
    },
    {
      label: 'Strip test post',
      value: String(summary.stripTestPost.count),
      hint: 'Entries logged',
      to: '/field_operations/strip-test-post-dehaulming/data-entries',
    },
  ];
}

type SummaryKpiStripProps = {
  summary: FieldSummary;
  className?: string;
};

export function SummaryKpiStrip({ summary, className }: SummaryKpiStripProps) {
  const kpis = buildKpis(summary);

  return (
    <div
      className={cn(
        '-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 snap-x snap-mandatory sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-6',
        className,
      )}
    >
      {kpis.map((kpi) => (
        <Link key={kpi.label} to={kpi.to} className="min-w-[8.5rem] shrink-0 snap-start sm:min-w-0">
          <Card className="h-full border-border/80 shadow-none transition-colors hover:border-primary/40 hover:bg-muted/40">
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
        </Link>
      ))}
    </div>
  );
}
