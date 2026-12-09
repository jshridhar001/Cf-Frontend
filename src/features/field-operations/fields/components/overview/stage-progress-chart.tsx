import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardDescription, CardTitle } from '@/components/ui/card';
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import type { FieldOverviewAnalytics } from '@/features/field-operations/fields/lib/compute-field-overview-analytics';
import {
  acresLabel,
  fieldsLabel,
  formatAcresNumber,
} from '@/features/field-operations/fields/lib/format-acres';

const chartConfig = {
  acres: { label: 'Acres', color: 'oklch(0.55 0.14 145)' },
} satisfies ChartConfig;

type StageProgressChartProps = {
  analytics: FieldOverviewAnalytics;
};

export function StageProgressChart({ analytics }: StageProgressChartProps) {
  const data = [
    {
      stage: 'Registered',
      acres: analytics.registered.acres,
      fields: analytics.registered.fieldCount,
    },
    {
      stage: 'Planted',
      acres: analytics.planted.acres,
      fields: analytics.planted.fieldCount,
    },
    {
      stage: 'Rouged',
      acres: analytics.rouged.acres,
      fields: analytics.rouged.fieldCount,
    },
  ];

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Progress through rouging</CardTitle>
        <CardDescription>
          Acres at each stage from registration to plantation to rouging.
        </CardDescription>
      </PageCardHeader>
      <PageCardContent>
        <ChartContainer config={chartConfig} className="aspect-[2/1] w-full max-h-[280px]">
          <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16 }}>
            <CartesianGrid horizontal={false} />
            <XAxis
              type="number"
              tickLine={false}
              axisLine={false}
              tickFormatter={(value: number) => formatAcresNumber(value)}
            />
            <YAxis
              dataKey="stage"
              type="category"
              tickLine={false}
              axisLine={false}
              width={88}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  formatter={(value, _name, item) => {
                    const row = item.payload as (typeof data)[number] | undefined;
                    if (row == null || typeof value !== 'number') return null;
                    return (
                      <div className="grid gap-0.5">
                        <span>{acresLabel(value)}</span>
                        <span className="text-muted-foreground">{fieldsLabel(row.fields)}</span>
                      </div>
                    );
                  }}
                />
              }
            />
            <Bar dataKey="acres" fill="var(--color-acres)" radius={6} isAnimationActive={false} />
          </BarChart>
        </ChartContainer>
      </PageCardContent>
    </PageCard>
  );
}
