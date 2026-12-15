import { useMemo, useState } from 'react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardDescription, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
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
}> = [
  { value: 'station', label: 'Station', nameHeader: 'Station' },
  { value: 'officer', label: 'Officer', nameHeader: 'Officer' },
  { value: 'variety', label: 'Variety', nameHeader: 'Variety' },
];

function sumBreakdownRows(rows: FieldOverviewBreakdownRow[]) {
  return rows.reduce(
    (totals, row) => {
      totals.fieldCount += row.fieldCount;
      totals.dispatchedAcres += row.dispatchedAcres;
      totals.registeredAcres += row.registeredAcres;
      totals.plantedAcres += row.plantedAcres;
      totals.rougedAcres += row.rougedAcres;
      totals.notPlanted += row.registeredNotPlanted.acres;
      totals.notRouged += row.plantedNotRouged.acres;
      totals.noStripTests += row.rougedNoStripTests.acres;
      return totals;
    },
    {
      fieldCount: 0,
      dispatchedAcres: 0,
      registeredAcres: 0,
      plantedAcres: 0,
      rougedAcres: 0,
      notPlanted: 0,
      notRouged: 0,
      noStripTests: 0,
    },
  );
}

function BreakdownTable({
  nameHeader,
  rows,
  formatName,
}: {
  nameHeader: string;
  rows: FieldOverviewBreakdownRow[];
  formatName?: (name: string) => string;
}) {
  const totals = useMemo(() => sumBreakdownRows(rows), [rows]);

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
            <TableHead className="text-right">Dispatched acres</TableHead>
            <TableHead className="text-right">Registered acres</TableHead>
            <TableHead className="text-right">Yet to be registered</TableHead>
            <TableHead className="text-right">Planted acres</TableHead>
            <TableHead className="text-right">Yet to be planted</TableHead>
            <TableHead className="text-right">Rouged acres</TableHead>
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
              <TableCell className="text-right tabular-nums">
                {formatAcresNumber(row.dispatchedAcres)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatAcresNumber(row.registeredAcres)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatAcresNumber(row.dispatchedAcres - row.registeredAcres)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatAcresNumber(row.plantedAcres)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatAcresNumber(row.registeredNotPlanted.acres)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatAcresNumber(row.rougedAcres)}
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
        <TableFooter>
          <TableRow>
            <TableCell className="font-medium">Total</TableCell>
            <TableCell className="text-right font-medium tabular-nums">
              {formatFieldCount(totals.fieldCount)}
            </TableCell>
            <TableCell className="text-right font-medium tabular-nums">
              {formatAcresNumber(totals.dispatchedAcres)}
            </TableCell>
            <TableCell className="text-right font-medium tabular-nums">
              {formatAcresNumber(totals.registeredAcres)}
            </TableCell>
            <TableCell className="text-right font-medium tabular-nums">
              {formatAcresNumber(totals.dispatchedAcres - totals.registeredAcres)}
            </TableCell>
            <TableCell className="text-right font-medium tabular-nums">
              {formatAcresNumber(totals.plantedAcres)}
            </TableCell>
            <TableCell className="text-right font-medium tabular-nums">
              {formatAcresNumber(totals.notPlanted)}
            </TableCell>
            <TableCell className="text-right font-medium tabular-nums">
              {formatAcresNumber(totals.rougedAcres)}
            </TableCell>
            <TableCell className="text-right font-medium tabular-nums">
              {formatAcresNumber(totals.notRouged)}
            </TableCell>
            <TableCell className="text-right font-medium tabular-nums">
              {formatAcresNumber(totals.noStripTests)}
            </TableCell>
          </TableRow>
        </TableFooter>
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
          Station and officer views, plus variety tabs with registered, dispatched, planted, and
          pipeline gap acres.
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
            <BreakdownTable nameHeader="Station" rows={byStation} />
          </TabsContent>
          <TabsContent value="officer">
            <BreakdownTable nameHeader="Officer" rows={byOfficer} />
          </TabsContent>
          <TabsContent value="variety">
            <VarietySizeTabs varieties={byVarietySizes} />
          </TabsContent>
        </Tabs>
      </PageCardContent>
    </PageCard>
  );
}
