import { useState } from 'react';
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
import type { FieldOverviewBreakdownRow } from '@/features/field-operations/fields/lib/compute-field-overview-analytics';
import { formatAcresNumber, formatFieldCount } from '@/features/field-operations/fields/lib/format-acres';
import { formatSeedSize } from '@/lib/format-seed-size';

type BreakdownKind = 'district' | 'village' | 'officer' | 'variety' | 'size';

type BreakdownTablesProps = {
  byDistrict: FieldOverviewBreakdownRow[];
  byVillage: FieldOverviewBreakdownRow[];
  byOfficer: FieldOverviewBreakdownRow[];
  byVariety: FieldOverviewBreakdownRow[];
  bySize: FieldOverviewBreakdownRow[];
};

const tabs: Array<{
  value: BreakdownKind;
  label: string;
  nameHeader: string;
  showRegistered: boolean;
  formatName?: (name: string) => string;
}> = [
  { value: 'district', label: 'District', nameHeader: 'District', showRegistered: true },
  { value: 'village', label: 'Village', nameHeader: 'Village', showRegistered: true },
  { value: 'officer', label: 'Officer', nameHeader: 'Officer', showRegistered: true },
  { value: 'variety', label: 'Variety', nameHeader: 'Variety', showRegistered: false },
  {
    value: 'size',
    label: 'Size',
    nameHeader: 'Seed size',
    showRegistered: false,
    formatName: formatSeedSize,
  },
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

export function BreakdownTables({
  byDistrict,
  byVillage,
  byOfficer,
  byVariety,
  bySize,
}: BreakdownTablesProps) {
  const [active, setActive] = useState<BreakdownKind>('district');
  const rowsByKind: Record<BreakdownKind, FieldOverviewBreakdownRow[]> = {
    district: byDistrict,
    village: byVillage,
    officer: byOfficer,
    variety: byVariety,
    size: bySize,
  };

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Breakdowns</CardTitle>
        <CardDescription>
          Area, officer, variety, and size views of registered, planted, and rouged acres — plus
          pipeline gaps.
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
          {tabs.map((tab) => (
            <TabsContent key={tab.value} value={tab.value}>
              <BreakdownTable
                nameHeader={tab.nameHeader}
                rows={rowsByKind[tab.value]}
                showRegistered={tab.showRegistered}
                formatName={tab.formatName}
              />
            </TabsContent>
          ))}
        </Tabs>
      </PageCardContent>
    </PageCard>
  );
}
