import { useMemo, useState } from 'react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardDescription, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type {
  FieldOverviewBreakdownRow,
  FieldVarietySizeBreakdown,
} from '@/features/field-operations/fields/lib/compute-field-overview-analytics';
import { formatAcresNumber, formatFieldCount } from '@/features/field-operations/fields/lib/format-acres';
import { formatSeedSize } from '@/lib/format-seed-size';

type BreakdownKind = 'station' | 'officer' | 'variety';

type BreakdownTablesProps = {
  byStation: FieldOverviewBreakdownRow[];
  byOfficer: FieldOverviewBreakdownRow[];
  byVarietySizes: FieldVarietySizeBreakdown[];
};

const tabs: Array<{
  value: BreakdownKind;
  label: string;
  nameHeader: string;
  showRegistered: boolean;
}> = [
  { value: 'station', label: 'Station', nameHeader: 'Station', showRegistered: true },
  { value: 'officer', label: 'Officer', nameHeader: 'Officer', showRegistered: true },
  { value: 'variety', label: 'Variety', nameHeader: 'Variety', showRegistered: false },
];

function BreakdownTable({
  nameHeader,
  rows,
  showRegistered,
  formatName,
}: {
  nameHeader: string;
  rows: FieldOverviewBreakdownRow[];
  showRegistered: boolean;
  formatName?: (name: string) => string;
}) {
  if (rows.length === 0) {
    return <p className="text-sm text-muted-foreground">No data yet.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-md border">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead>{nameHeader}</TableHead>
            <TableHead className="text-right">Fields</TableHead>
            {showRegistered ? (
              <TableHead className="text-right">Registered acres</TableHead>
            ) : null}
            <TableHead className="text-right">Planted acres</TableHead>
            <TableHead className="text-right">Rouged acres</TableHead>
            <TableHead className="text-right">Not planted</TableHead>
            <TableHead className="text-right">Not rouged</TableHead>
            <TableHead className="text-right">No strip tests</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell className="font-medium">
                {formatName ? formatName(row.name) : row.name}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatFieldCount(row.fieldCount)}
              </TableCell>
              {showRegistered ? (
                <TableCell className="text-right tabular-nums">
                  {formatAcresNumber(row.registeredAcres)}
                </TableCell>
              ) : null}
              <TableCell className="text-right tabular-nums">
                {formatAcresNumber(row.plantedAcres)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatAcresNumber(row.rougedAcres)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatAcresNumber(row.registeredNotPlanted.acres)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatAcresNumber(row.plantedNotRouged.acres)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatAcresNumber(row.rougedNoStripTests.acres)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function VarietySizeTabs({ varieties }: { varieties: FieldVarietySizeBreakdown[] }) {
  const defaultVarietyId = varieties[0]?.id ?? '';
  const [activeVarietyId, setActiveVarietyId] = useState(defaultVarietyId);

  const selectedVarietyId = useMemo(() => {
    if (varieties.some((variety) => variety.id === activeVarietyId)) {
      return activeVarietyId;
    }
    return defaultVarietyId;
  }, [activeVarietyId, defaultVarietyId, varieties]);

  if (varieties.length === 0) {
    return <p className="text-sm text-muted-foreground">No planted varieties yet.</p>;
  }

  return (
    <Tabs
      value={selectedVarietyId}
      onValueChange={setActiveVarietyId}
      className="flex flex-col gap-4"
    >
      <TabsList className="w-full justify-start overflow-x-auto md:overflow-visible">
        {varieties.map((variety) => (
          <TabsTrigger key={variety.id} value={variety.id} className="shrink-0 md:flex-1">
            {variety.name}
          </TabsTrigger>
        ))}
      </TabsList>
      {varieties.map((variety) => (
        <TabsContent key={variety.id} value={variety.id}>
          <BreakdownTable
            nameHeader="Seed size"
            rows={variety.bySize}
            showRegistered={false}
            formatName={formatSeedSize}
          />
        </TabsContent>
      ))}
    </Tabs>
  );
}

export function BreakdownTables({
  byStation,
  byOfficer,
  byVarietySizes,
}: BreakdownTablesProps) {
  const [active, setActive] = useState<BreakdownKind>('station');

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Breakdowns</CardTitle>
        <CardDescription>
          Station and officer views, plus variety tabs with size-wise planted and pipeline gap
          acres.
        </CardDescription>
      </PageCardHeader>
      <PageCardContent>
        <Tabs
          value={active}
          onValueChange={(value) => setActive(value as BreakdownKind)}
          className="flex flex-col gap-4"
        >
          <TabsList className="w-full justify-start overflow-x-auto md:overflow-visible">
            {tabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} className="shrink-0 md:flex-1">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="station">
            <BreakdownTable
              nameHeader="Station"
              rows={byStation}
              showRegistered
            />
          </TabsContent>
          <TabsContent value="officer">
            <BreakdownTable
              nameHeader="Officer"
              rows={byOfficer}
              showRegistered
            />
          </TabsContent>
          <TabsContent value="variety">
            <VarietySizeTabs varieties={byVarietySizes} />
          </TabsContent>
        </Tabs>
      </PageCardContent>
    </PageCard>
  );
}
