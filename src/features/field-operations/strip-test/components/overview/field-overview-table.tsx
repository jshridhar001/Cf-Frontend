import { ChevronDown } from 'lucide-react';
import { Fragment, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemHeader,
  ItemTitle,
} from '@/components/ui/item';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ReportFarmerLink,
  ReportFieldLink,
} from '@/features/field-operations/components/report/report-entity-links';
import {
  DEFAULT_FIELD_OVERVIEW_SORT,
  type FieldOverviewSort,
  type FieldOverviewSortColumn,
  type FieldStripTestOverviewMetrics,
  type FieldStripTestOverviewRow,
  formatOverviewMeasure,
  formatOverviewPercent,
  nextFieldOverviewSort,
  sortFieldStripTestOverviewRows,
  totalFieldStripTestOverviewAcres,
} from '@/features/field-operations/strip-test/lib/field-strip-test-overview';
import { StripSizeMixChart } from '@/features/field-view/components/strip-size-mix-chart';
import {
  ariaSortValue,
  MasterTableSortHeader,
} from '@/features/master/components/master-table-sort-header';
import { cn } from '@/lib/utils';

const COLUMN_COUNT = 14;
const textHeadClass = 'min-w-40 px-4 whitespace-nowrap font-semibold';
const textCellClass = 'min-w-40 px-4 whitespace-nowrap';
const numericHeadClass = 'min-w-28 px-4 text-right whitespace-nowrap font-semibold';
const numericCellClass = 'min-w-28 px-4 text-right tabular-nums whitespace-nowrap';

const SORT_HEADERS: Array<{
  column: FieldOverviewSortColumn;
  label: string;
  align: 'left' | 'right';
}> = [
  { column: 'farmerName', label: 'Farmer', align: 'left' },
  { column: 'stationName', label: 'Station', align: 'left' },
  { column: 'fieldName', label: 'Field', align: 'left' },
  { column: 'acres', label: 'Acres', align: 'right' },
  { column: 'areaM2', label: 'Strip area (m²)', align: 'right' },
  { column: 'sizeSegmentCount', label: 'Size segments', align: 'right' },
  { column: 'tubers', label: 'Tubers', align: 'right' },
  { column: 'weightKg', label: 'Weight (kg)', align: 'right' },
  { column: 'below50WeightPct', label: 'Below 50 %', align: 'right' },
  { column: 'above50WeightPct', label: 'Above 50 %', align: 'right' },
  { column: 'bagsPerAcre', label: 'Bags per acre', align: 'right' },
  { column: 'expectedBags', label: 'Expected bags', align: 'right' },
  { column: 'expectedKg', label: 'Expected kg', align: 'right' },
];

function emptyValue() {
  return <span className="text-muted-foreground">—</span>;
}

function MeasureValue({ value }: { value: number | null }) {
  if (value == null) return emptyValue();
  return formatOverviewMeasure(value);
}

function PercentValue({ value }: { value: number | null }) {
  return formatOverviewPercent(value) ?? emptyValue();
}

function MetricCells({
  metrics,
  emphasize = false,
}: {
  metrics: FieldStripTestOverviewMetrics;
  emphasize?: boolean;
}) {
  const weightClass = emphasize ? 'font-semibold' : undefined;

  return (
    <>
      <TableCell className={cn(numericCellClass, weightClass)}>
        {formatOverviewMeasure(metrics.areaM2)}
      </TableCell>
      <TableCell className={cn(numericCellClass, weightClass)}>
        {formatOverviewMeasure(metrics.sizeSegmentCount)}
      </TableCell>
      <TableCell className={cn(numericCellClass, weightClass)}>
        {formatOverviewMeasure(metrics.tubers)}
      </TableCell>
      <TableCell className={cn(numericCellClass, weightClass)}>
        {formatOverviewMeasure(metrics.weightKg)}
      </TableCell>
      <TableCell className={cn(numericCellClass, weightClass)}>
        <PercentValue value={metrics.below50WeightPct} />
      </TableCell>
      <TableCell className={cn(numericCellClass, weightClass)}>
        <PercentValue value={metrics.above50WeightPct} />
      </TableCell>
      <TableCell className={cn(numericCellClass, weightClass)}>
        <MeasureValue value={metrics.bagsPerAcre} />
      </TableCell>
      <TableCell className={cn(numericCellClass, weightClass)}>
        <MeasureValue value={metrics.expectedBags} />
      </TableCell>
      <TableCell className={cn(numericCellClass, weightClass)}>
        <MeasureValue value={metrics.expectedKg} />
      </TableCell>
    </>
  );
}

function MobileMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium tabular-nums">{value}</dd>
    </div>
  );
}

function mobileValue(value: number | null) {
  return value == null ? '—' : formatOverviewMeasure(value);
}

function SizeMixPanel({ metrics }: { metrics: FieldStripTestOverviewMetrics }) {
  if (metrics.sizes.every((size) => !(size.weightKg > 0))) {
    return <p className="text-sm text-muted-foreground">No tuber weights recorded.</p>;
  }

  return <StripSizeMixChart sizes={metrics.sizes} />;
}

function ExpandButton({
  expanded,
  fieldName,
  onClick,
}: {
  expanded: boolean;
  fieldName: string;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      aria-expanded={expanded}
      aria-label={expanded ? `Hide size mix for ${fieldName}` : `Show size mix for ${fieldName}`}
      onClick={onClick}
    >
      <ChevronDown className={cn('transition-transform', expanded && 'rotate-180')} />
    </Button>
  );
}

function SortableHead({
  label,
  align,
  sorted,
  onToggle,
}: {
  label: string;
  align: 'left' | 'right';
  sorted: false | 'asc' | 'desc';
  onToggle: () => void;
}) {
  return (
    <TableHead
      className={align === 'right' ? numericHeadClass : textHeadClass}
      aria-sort={ariaSortValue(sorted)}
    >
      <MasterTableSortHeader canSort sorted={sorted} onToggle={onToggle}>
        {label}
      </MasterTableSortHeader>
    </TableHead>
  );
}

export function FieldOverviewTable({
  rows,
  total,
}: {
  rows: FieldStripTestOverviewRow[];
  total: FieldStripTestOverviewMetrics;
}) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [sort, setSort] = useState<FieldOverviewSort>(DEFAULT_FIELD_OVERVIEW_SORT);
  const sortedRows = useMemo(() => sortFieldStripTestOverviewRows(rows, sort), [rows, sort]);
  const totalAcres = totalFieldStripTestOverviewAcres(rows);

  if (rows.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No pre-dehaulming strip tests have been recorded yet.
      </p>
    );
  }

  function toggleRow(id: string) {
    setExpandedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSort(column: FieldOverviewSortColumn) {
    setSort((current) => nextFieldOverviewSort(current, column));
  }

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <div className="hidden overflow-x-auto rounded-2xl border md:block">
        <Table className="min-w-max">
          <TableHeader className="bg-muted">
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-10 px-2">
                <span className="sr-only">Size mix</span>
              </TableHead>
              {SORT_HEADERS.map((header) => (
                <SortableHead
                  key={header.column}
                  label={header.label}
                  align={header.align}
                  sorted={sort.column === header.column ? sort.direction : false}
                  onToggle={() => toggleSort(header.column)}
                />
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedRows.map((row) => {
              const expanded = expandedIds.has(row.id);
              return (
                <Fragment key={row.id}>
                  <TableRow>
                    <TableCell className="px-2">
                      <ExpandButton
                        expanded={expanded}
                        fieldName={row.fieldName}
                        onClick={() => toggleRow(row.id)}
                      />
                    </TableCell>
                    <TableCell className={textCellClass}>
                      <ReportFarmerLink farmerId={row.farmerId} name={row.farmerName} />
                    </TableCell>
                    <TableCell className={textCellClass}>{row.stationName}</TableCell>
                    <TableCell className={textCellClass}>
                      <ReportFieldLink
                        farmerId={row.farmerId}
                        fieldId={row.fieldId}
                        name={row.fieldName}
                      />
                    </TableCell>
                    <TableCell className={numericCellClass}>
                      <MeasureValue value={row.acres} />
                    </TableCell>
                    <MetricCells metrics={row} />
                  </TableRow>
                  {expanded ? (
                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={COLUMN_COUNT} className="bg-muted/20 px-4 py-4">
                        <div className="mx-auto max-w-md">
                          <SizeMixPanel metrics={row} />
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : null}
                </Fragment>
              );
            })}
          </TableBody>
          <TableFooter>
            <TableRow className="hover:bg-transparent">
              <TableCell className="px-2" />
              <TableCell colSpan={3} className={cn(textCellClass, 'font-semibold')}>
                Total
              </TableCell>
              <TableCell className={cn(numericCellClass, 'font-semibold')}>
                <MeasureValue value={totalAcres} />
              </TableCell>
              <MetricCells metrics={total} emphasize />
            </TableRow>
          </TableFooter>
        </Table>
      </div>

      <ItemGroup className="md:hidden">
        {sortedRows.map((row) => (
          <Item key={row.id} variant="outline" size="sm" className="items-start">
            <ItemHeader className="gap-3">
              <ItemContent className="min-w-0">
                <ItemTitle>
                  <ReportFarmerLink farmerId={row.farmerId} name={row.farmerName} />
                </ItemTitle>
                <ItemDescription>
                  <ReportFieldLink
                    farmerId={row.farmerId}
                    fieldId={row.fieldId}
                    name={row.fieldName}
                  />
                </ItemDescription>
              </ItemContent>
            </ItemHeader>
            <ItemContent className="gap-3">
              <dl className="grid grid-cols-2 gap-x-3 gap-y-2">
                <MobileMetric label="Station" value={row.stationName || '—'} />
                <MobileMetric label="Acres" value={mobileValue(row.acres)} />
                <MobileMetric label="Strip area (m²)" value={formatOverviewMeasure(row.areaM2)} />
                <MobileMetric
                  label="Size segments"
                  value={formatOverviewMeasure(row.sizeSegmentCount)}
                />
                <MobileMetric label="Tubers" value={formatOverviewMeasure(row.tubers)} />
                <MobileMetric label="Weight (kg)" value={formatOverviewMeasure(row.weightKg)} />
                <MobileMetric
                  label="Below 50 %"
                  value={formatOverviewPercent(row.below50WeightPct) ?? '—'}
                />
                <MobileMetric
                  label="Above 50 %"
                  value={formatOverviewPercent(row.above50WeightPct) ?? '—'}
                />
                <MobileMetric label="Bags per acre" value={mobileValue(row.bagsPerAcre)} />
                <MobileMetric label="Expected bags" value={mobileValue(row.expectedBags)} />
                <MobileMetric label="Expected kg" value={mobileValue(row.expectedKg)} />
              </dl>
              <SizeMixPanel metrics={row} />
            </ItemContent>
          </Item>
        ))}
      </ItemGroup>

      <div className="rounded-2xl border px-3.5 py-3 text-sm md:hidden">
        <p className="font-medium">Total</p>
        <p className="mt-1 text-muted-foreground">
          {mobileValue(totalAcres)} acres · {formatOverviewMeasure(total.areaM2)} m² ·{' '}
          {formatOverviewMeasure(total.tubers)} tubers · {formatOverviewMeasure(total.weightKg)} kg
          · {formatOverviewPercent(total.below50WeightPct) ?? '—'} below 50 ·{' '}
          {formatOverviewPercent(total.above50WeightPct) ?? '—'} above 50 ·{' '}
          {mobileValue(total.bagsPerAcre)} bags/acre · {mobileValue(total.expectedBags)} expected
          bags
        </p>
      </div>
    </div>
  );
}
