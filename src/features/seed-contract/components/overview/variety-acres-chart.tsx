import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from 'recharts';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardDescription, CardTitle } from '@/components/ui/card';
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import type { VarietyAnalytics } from '@/features/seed-contract/lib/compute-seed-contract-analytics';
import { formatAcres, formatPct } from '@/features/seed-contract/lib/format-analytics';

const chartConfig = {
  acres: { label: 'Contracted acres', color: 'var(--chart-1)' },
} satisfies ChartConfig;

export function VarietyAcresChart({
  varieties,
  colors,
}: {
  varieties: VarietyAnalytics[];
  colors: Map<string, string>;
}) {
  const rows = varieties.filter((variety) => variety.acres > 0);
  const height = Math.max(180, rows.length * 44 + 40);

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Contracted acres by variety</CardTitle>
        <CardDescription className="hidden sm:block">
          Share of total contracted acres per variety.
        </CardDescription>
      </PageCardHeader>
      <PageCardContent className="flex flex-col gap-4">
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No acre-based contracts to show.</p>
        ) : (
          <ChartContainer config={chartConfig} className="aspect-auto w-full" style={{ height }}>
            <BarChart
              accessibilityLayer
              data={rows}
              layout="vertical"
              margin={{ left: 4, right: 12 }}
            >
              <CartesianGrid horizontal={false} />
              <YAxis
                dataKey="name"
                type="category"
                tickLine={false}
                axisLine={false}
                width={96}
                tickFormatter={(value: string) =>
                  value.length > 14 ? `${value.slice(0, 13)}…` : value
                }
              />
              <XAxis
                type="number"
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => formatAcres(Number(value))}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    hideIndicator
                    labelFormatter={(_label, payload) => {
                      const row = payload?.[0]?.payload as VarietyAnalytics | undefined;
                      if (!row) return _label;
                      return (
                        <div className="grid gap-1">
                          <span>{row.name}</span>
                          <span className="font-normal text-muted-foreground">
                            {formatPct(row.acresSharePct)} · {row.farmers} farmers · {row.contracts}{' '}
                            contracts · {formatAcres(row.dispatchedAcres)} acres dispatched
                          </span>
                        </div>
                      );
                    }}
                  />
                }
              />
              <Bar dataKey="acres" radius={[0, 4, 4, 0]}>
                {rows.map((row) => (
                  <Cell key={row.id} fill={colors.get(row.name) ?? 'var(--chart-1)'} />
                ))}
              </Bar>
            </BarChart>
          </ChartContainer>
        )}
      </PageCardContent>
    </PageCard>
  );
}
