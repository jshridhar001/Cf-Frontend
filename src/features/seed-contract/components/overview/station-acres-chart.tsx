import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Button } from '@/components/ui/button';
import { CardDescription, CardTitle } from '@/components/ui/card';
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import {
  limitStationsByAcres,
  type StationAnalytics,
} from '@/features/seed-contract/lib/compute-seed-contract-analytics';
import { formatAcres, formatPct } from '@/features/seed-contract/lib/format-analytics';

type StationPoint = {
  name: string;
  total: number;
  sharePct: number;
  farmers: number;
  contracts: number;
} & Record<string, string | number>;

export function StationAcresChart({
  stations,
  varietyNames,
  varietyKeys,
  chartConfig,
}: {
  stations: StationAnalytics[];
  varietyNames: string[];
  varietyKeys: Map<string, string>;
  chartConfig: ChartConfig;
}) {
  const [varietyName, setVarietyName] = useState<string | null>(null);

  const ranked = useMemo(() => {
    if (!varietyName) return limitStationsByAcres(stations);
    const scoped = stations
      .map((station) => {
        const acres = station.acresByVariety[varietyName] ?? 0;
        return { ...station, acres, acresByVariety: { [varietyName]: acres } };
      })
      .filter((station) => station.acres > 0)
      .sort((a, b) => b.acres - a.acres || a.name.localeCompare(b.name));
    return limitStationsByAcres(scoped);
  }, [stations, varietyName]);

  const series = useMemo(
    () =>
      varietyNames.filter(
        (name) =>
          (!varietyName || name === varietyName) &&
          ranked.some((station) => (station.acresByVariety[name] ?? 0) > 0),
      ),
    [ranked, varietyName, varietyNames],
  );

  const data = useMemo(
    () =>
      ranked.map((station) => {
        const point: StationPoint = {
          name: station.name,
          total: station.acres,
          sharePct: station.acresSharePct,
          farmers: station.farmers,
          contracts: station.contracts,
        };
        for (const name of series) {
          const key = varietyKeys.get(name);
          if (key) point[key] = station.acresByVariety[name] ?? 0;
        }
        return point;
      }),
    [ranked, series, varietyKeys],
  );

  const height = Math.max(220, ranked.length * 40 + 48);

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Contracted acres by station</CardTitle>
        <CardDescription className="hidden sm:block">
          Acre-based contracts, stacked by variety. Rejected contracts are left out.
        </CardDescription>
      </PageCardHeader>
      <PageCardContent className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={varietyName === null ? 'default' : 'outline'}
            onClick={() => setVarietyName(null)}
          >
            All
          </Button>
          {varietyNames.map((name) => (
            <Button
              key={name}
              type="button"
              size="sm"
              variant={varietyName === name ? 'default' : 'outline'}
              onClick={() => setVarietyName(varietyName === name ? null : name)}
            >
              {name}
            </Button>
          ))}
        </div>
        {data.length === 0 ? (
          <p className="text-sm text-muted-foreground">No acre-based contracts to show.</p>
        ) : (
          <ChartContainer config={chartConfig} className="aspect-auto w-full" style={{ height }}>
            <BarChart
              accessibilityLayer
              data={data}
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
                    labelFormatter={(_label, payload) => {
                      const row = payload?.[0]?.payload as StationPoint | undefined;
                      if (!row) return _label;
                      return (
                        <div className="grid gap-1">
                          <span>{row.name}</span>
                          <span className="font-normal text-muted-foreground">
                            {formatAcres(row.total)} acres · {formatPct(row.sharePct)} ·{' '}
                            {row.farmers} farmers · {row.contracts} contracts
                          </span>
                        </div>
                      );
                    }}
                  />
                }
              />
              <ChartLegend content={<ChartLegendContent />} />
              {series.map((name, index) => {
                const key = varietyKeys.get(name);
                if (!key) return null;
                return (
                  <Bar
                    key={key}
                    dataKey={key}
                    stackId="acres"
                    fill={`var(--color-${key})`}
                    radius={index === series.length - 1 ? [0, 4, 4, 0] : 0}
                  />
                );
              })}
            </BarChart>
          </ChartContainer>
        )}
      </PageCardContent>
    </PageCard>
  );
}
