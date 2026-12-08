import { Link } from '@tanstack/react-router';
import { UsersIcon } from 'lucide-react';
import { useMemo } from 'react';
import { PageCard, PageCardContent } from '@/components/page-card';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@/components/ui/item';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { OfficerFarmer } from '@/features/field-officer-dashboard/types';

function formatAcres(acres: string | number) {
  const parsed = typeof acres === 'number' ? acres : Number(acres);
  if (Number.isNaN(parsed)) return String(acres);
  return parsed.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 3,
  });
}

function countOrDash(count: number) {
  return count > 0 ? String(count) : '—';
}

type FieldRow = {
  key: string;
  farmerId: string;
  farmerName: string;
  familyName: string | null;
  stationName: string | null;
  fieldId: string;
  fieldName: string;
  acres: string;
  plantation: number;
  irrigation: number;
  rouging: number;
  dehaulming: number;
  stripTest: number;
  fieldVisit: number;
};

function flattenFieldRows(farmers: OfficerFarmer[]): FieldRow[] {
  return farmers.flatMap((farmer) =>
    farmer.fields.map((field) => ({
      key: field.id,
      farmerId: farmer.id,
      farmerName: farmer.name,
      familyName: farmer.family?.name ?? null,
      stationName: farmer.station?.name ?? null,
      fieldId: field.id,
      fieldName: field.name,
      acres: field.acres,
      plantation: field.activity.plantation.count,
      irrigation: field.activity.irrigation.count,
      rouging: field.activity.rouging.count,
      dehaulming: field.activity.dehaulming.count,
      stripTest: field.activity.stripTest.count,
      fieldVisit: field.activity.fieldVisit?.count ?? 0,
    })),
  );
}

type OfficerFieldsTableProps = {
  farmers: OfficerFarmer[];
  searchQuery: string;
  emptyDescription?: string;
};

export function OfficerFieldsTable({
  farmers,
  searchQuery,
  emptyDescription = 'Fields assigned to you will show their farmers here.',
}: OfficerFieldsTableProps) {
  const rows = useMemo(() => flattenFieldRows(farmers), [farmers]);

  if (farmers.length === 0) {
    const hasSearch = searchQuery.trim().length > 0;

    return (
      <Empty className="border bg-muted/20">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <UsersIcon />
          </EmptyMedia>
          <EmptyTitle>{hasSearch ? 'No matching farmers' : 'No farmers assigned'}</EmptyTitle>
          <EmptyDescription>
            {hasSearch ? 'Try a different name, account number, or family.' : emptyDescription}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <PageCard>
      <PageCardContent>
        <div className="hidden overflow-x-auto rounded-md border md:block">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead>Farmer</TableHead>
                <TableHead>Family</TableHead>
                <TableHead>Station</TableHead>
                <TableHead>Field</TableHead>
                <TableHead className="text-right">Acres</TableHead>
                <TableHead className="text-right">Plantation</TableHead>
                <TableHead className="text-right">Irrigation</TableHead>
                <TableHead className="text-right">Rouging</TableHead>
                <TableHead className="text-right">Dehaulming</TableHead>
                <TableHead className="text-right">Strip test</TableHead>
                <TableHead className="text-right">Field visits</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.key}>
                  <TableCell>
                    <Link
                      to="/farmers/$id"
                      params={{ id: row.farmerId }}
                      className="font-medium text-primary hover:underline"
                    >
                      {row.farmerName}
                    </Link>
                  </TableCell>
                  <TableCell>{row.familyName ?? '—'}</TableCell>
                  <TableCell>{row.stationName ?? '—'}</TableCell>
                  <TableCell>
                    <Link
                      to="/farmers/$id/fields/$fieldId"
                      params={{ id: row.farmerId, fieldId: row.fieldId }}
                      className="font-medium text-primary hover:underline"
                    >
                      {row.fieldName}
                    </Link>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatAcres(row.acres)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {countOrDash(row.plantation)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {countOrDash(row.irrigation)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {countOrDash(row.rouging)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {countOrDash(row.dehaulming)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {countOrDash(row.stripTest)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {countOrDash(row.fieldVisit)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <ItemGroup className="md:hidden">
          {rows.map((row) => (
            <Item key={row.key} variant="outline" size="sm" className="items-start">
              <ItemContent className="min-w-0">
                <ItemTitle>
                  <Link
                    to="/farmers/$id/fields/$fieldId"
                    params={{ id: row.farmerId, fieldId: row.fieldId }}
                    className="text-primary hover:underline"
                  >
                    {row.fieldName}
                  </Link>
                </ItemTitle>
                <ItemDescription>
                  <Link
                    to="/farmers/$id"
                    params={{ id: row.farmerId }}
                    className="text-primary hover:underline"
                  >
                    {row.farmerName}
                  </Link>
                  {row.familyName ? ` · ${row.familyName}` : ''}
                  {row.stationName ? ` · ${row.stationName}` : ''}
                </ItemDescription>
                <ItemDescription>
                  {formatAcres(row.acres)} acres
                  {row.plantation > 0 ? ` · Plantation ${row.plantation}` : ''}
                  {row.irrigation > 0 ? ` · Irrigation ${row.irrigation}` : ''}
                  {row.rouging > 0 ? ` · Rouging ${row.rouging}` : ''}
                  {row.dehaulming > 0 ? ` · Dehaulming ${row.dehaulming}` : ''}
                  {row.stripTest > 0 ? ` · Strip test ${row.stripTest}` : ''}
                  {row.fieldVisit > 0 ? ` · Field visits ${row.fieldVisit}` : ''}
                </ItemDescription>
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>
      </PageCardContent>
    </PageCard>
  );
}
