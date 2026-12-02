import { PackageIcon } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Progress } from '@/components/ui/progress';
import type { StationAnalytics } from '@/features/seed-contract/lib/compute-seed-contract-analytics';
import { formatCount, formatPct } from '@/features/seed-contract/lib/format-analytics';

const TOP_STATIONS = 10;

const chartConfig = {
  requestedBags: { label: 'Requested', color: 'var(--chart-1)' },
  scheduledBags: { label: 'Scheduled', color: 'var(--chart-2)' },
  dispatchedBags: { label: 'Dispatched', color: 'var(--chart-3)' },
} satisfies ChartConfig;

export function ExtraBagsByStation({
  stations,
  top,
}: {
  stations: StationAnalytics[];
  top: StationAnalytics | null;
}) {
  const rows = stations.slice(0, TOP_STATIONS);
  const height = Math.max(200, rows.length * 56 + 48);

  return (
    <PageCard>
      <PageCardHeader className="has-data-[slot=card-action]:grid-cols-[1fr_auto]">
        <CardTitle>Extra bags by station</CardTitle>
        <CardDescription className="hidden sm:block">
          Bag-based seed contracts and their requisitions.
        </CardDescription>
        {top ? (
          <CardAction>
            <Badge variant="secondary" className="tabular-nums">
              Most: {top.name} · {formatCount(top.requestedBags)} bags
            </Badge>
          </CardAction>
        ) : null}
      </PageCardHeader>
      <PageCardContent className="flex flex-col gap-4">
        {rows.length === 0 ? (
          <Empty className="border p-6">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <PackageIcon />
              </EmptyMedia>
              <EmptyTitle>No extra bags yet</EmptyTitle>
              <EmptyDescription>No active seed contract is entered in bags.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <>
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
                  tickFormatter={(value) => formatCount(Number(value))}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="requestedBags" fill="var(--color-requestedBags)" radius={3} />
                <Bar dataKey="scheduledBags" fill="var(--color-scheduledBags)" radius={3} />
                <Bar dataKey="dispatchedBags" fill="var(--color-dispatchedBags)" radius={3} />
              </BarChart>
            </ChartContainer>
            <ol className="flex flex-col gap-3">
              {rows.map((station, index) => {
                const dispatchedPct =
                  station.requestedBags > 0
                    ? (station.dispatchedBags / station.requestedBags) * 100
                    : 0;
                return (
                  <li key={station.id} className="flex flex-col gap-1.5">
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="min-w-0 truncate font-medium">
                        {index + 1}. {station.name}
                      </span>
                      <span className="shrink-0 text-muted-foreground tabular-nums">
                        {formatCount(station.dispatchedBags)} / {formatCount(station.requestedBags)}{' '}
                        bags · {formatPct(dispatchedPct)}
                      </span>
                    </div>
                    <Progress value={Math.min(100, dispatchedPct)} className="h-2" />
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </PageCardContent>
    </PageCard>
  );
}
