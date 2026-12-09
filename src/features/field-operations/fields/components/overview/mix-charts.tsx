import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardDescription, CardTitle } from '@/components/ui/card';
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import type { FieldOverviewBreakdownRow } from '@/features/field-operations/fields/lib/compute-field-overview-analytics';
import {
  acresLabel,
  fieldsLabel,
  formatAcresNumber,
} from '@/features/field-operations/fields/lib/format-acres';
import { formatSeedSize } from '@/lib/format-seed-size';

const chartConfig = {
  plantedAcres: { label: 'Planted acres', color: 'oklch(0.55 0.16 255)' },
} satisfies ChartConfig;

type MixChartCardProps = {
  title: string;
  description: string;
  rows: FieldOverviewBreakdownRow[];
  formatName?: (name: string) => string;
};

function MixChartCard({ title, description, rows, formatName }: MixChartCardProps) {
  const topRows = rows.filter((row) => row.plantedAcres > 0).slice(0, 8);
  const data = topRows.map((row) => ({
    name: formatName ? formatName(row.name) : row.name,
    plantedAcres: row.plantedAcres,
    fields: row.fieldCount,
  }));

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </PageCardHeader>
      <PageCardContent>
        {data.length === 0 ? (
          <p className="text-sm text-muted-foreground">No planted acres to chart yet.</p>
        ) : (
          <ChartContainer config={chartConfig} className="aspect-[4/3] w-full max-h-[280px]">
            <BarChart data={data} margin={{ left: 4, right: 8, bottom: 24 }}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="name"
                tickLine={false}
                axisLine={false}
                interval={0}
                angle={-20}
                textAnchor="end"
                height={48}
                tickFormatter={(value: string) =>
                  value.length > 12 ? `${value.slice(0, 11)}…` : value
                }
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={48}
                tickFormatter={(value: number) => formatAcresNumber(value)}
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
                          <span className="font-medium">{row.name}</span>
                          <span>{acresLabel(value)}</span>
                          <span className="text-muted-foreground">{fieldsLabel(row.fields)}</span>
                        </div>
                      );
                    }}
                  />
                }
              />
              <Bar
                dataKey="plantedAcres"
                fill="var(--color-plantedAcres)"
                radius={6}
                isAnimationActive={false}
              />
            </BarChart>
          </ChartContainer>
        )}
      </PageCardContent>
    </PageCard>
  );
}

type MixChartsProps = {
  byVariety: FieldOverviewBreakdownRow[];
  bySize: FieldOverviewBreakdownRow[];
};

export function MixCharts({ byVariety, bySize }: MixChartsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
      <MixChartCard
        title="Planted acres by variety"
        description="How planted area is split across varieties."
        rows={byVariety}
      />
      <MixChartCard
        title="Planted acres by seed size"
        description="How planted area is split across seed sizes."
        rows={bySize}
        formatName={formatSeedSize}
      />
    </div>
  );
}
