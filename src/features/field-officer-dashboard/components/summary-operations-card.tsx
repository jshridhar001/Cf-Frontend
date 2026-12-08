import { Link } from '@tanstack/react-router';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { FieldSummary } from '@/features/field-officer-dashboard/types';
import { cn } from '@/lib/utils';

type OperationRow = {
  label: string;
  entriesLabel: string;
  to:
    | '/field_operations/plantation/data-entries'
    | '/field_operations/irrigation/data-entries'
    | '/field_operations/rouging/data-entries'
    | '/field_operations/strip-test-pre-dehaulming/data-entries'
    | '/field_operations/dehaulming/data-entries'
    | '/field_operations/strip-test-post-dehaulming/data-entries'
    | '/field_operations/field-visit/data-entries';
};

function formatAcres(acres: string) {
  const parsed = Number(acres);
  if (Number.isNaN(parsed)) return acres;
  return parsed.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 3,
  });
}

function buildRows(summary: FieldSummary): OperationRow[] {
  return [
    {
      label: 'Plantation',
      entriesLabel: `${summary.plantation.count} (${formatAcres(summary.plantation.acres)} acres)`,
      to: '/field_operations/plantation/data-entries',
    },
    {
      label: 'Irrigation',
      entriesLabel: String(summary.irrigation.count),
      to: '/field_operations/irrigation/data-entries',
    },
    {
      label: 'Rouging',
      entriesLabel: String(summary.rouging.count),
      to: '/field_operations/rouging/data-entries',
    },
    {
      label: 'Strip test pre',
      entriesLabel: String(summary.stripTestPre.count),
      to: '/field_operations/strip-test-pre-dehaulming/data-entries',
    },
    {
      label: 'Dehaulming',
      entriesLabel: String(summary.dehaulming.count),
      to: '/field_operations/dehaulming/data-entries',
    },
    {
      label: 'Strip test post',
      entriesLabel: String(summary.stripTestPost.count),
      to: '/field_operations/strip-test-post-dehaulming/data-entries',
    },
    {
      label: 'Regular field visit',
      entriesLabel: String(summary.fieldVisit.count),
      to: '/field_operations/field-visit/data-entries',
    },
  ];
}

type SummaryOperationsCardProps = {
  summary: FieldSummary;
  className?: string;
};

export function SummaryOperationsCard({ summary, className }: SummaryOperationsCardProps) {
  const rows = buildRows(summary);

  return (
    <PageCard className={cn(className)}>
      <PageCardHeader>
        <CardTitle>Operations summary</CardTitle>
      </PageCardHeader>
      <PageCardContent>
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead>Operation</TableHead>
                <TableHead className="text-right">Entries</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.label}>
                  <TableCell>
                    <Link to={row.to} className="font-medium text-primary">
                      {row.label}
                    </Link>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{row.entriesLabel}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </PageCardContent>
    </PageCard>
  );
}
