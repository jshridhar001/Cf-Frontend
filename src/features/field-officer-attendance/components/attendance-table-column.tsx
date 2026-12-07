import { createColumnHelper } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import {
  formatAttendanceDate,
  formatAttendanceTime,
} from '@/features/field-officer-attendance/lib/format-attendance';
import type { FieldOfficerAttendance } from '@/features/field-officer-attendance/types';
import { MasterRowActions } from '@/features/master/components/master-row-actions';
import type { MasterTableFeatures } from '@/features/master/lib/master-table-features';

export type AttendanceTableRow = FieldOfficerAttendance;

export type AttendanceTableMeta = {
  showOfficer?: boolean;
  onEdit?: (attendance: AttendanceTableRow) => void;
  onDelete?: (attendance: AttendanceTableRow) => void;
};

const columnHelper = createColumnHelper<MasterTableFeatures, AttendanceTableRow>();

export function createAttendanceColumns(showOfficer: boolean) {
  return columnHelper.columns([
    columnHelper.accessor('attendanceDate', {
      header: 'Date',
      cell: ({ row }) => formatAttendanceDate(row.original.attendanceDate),
      filterFn: 'includesString',
      sortFn: 'alphanumeric',
    }),
    ...(showOfficer
      ? [
          columnHelper.accessor((row) => row.officer.name, {
            id: 'officer',
            header: 'Officer',
            cell: ({ row }) => row.original.officer.name,
            filterFn: 'includesString',
            sortFn: 'text',
          }),
        ]
      : []),
    columnHelper.accessor('startTime', {
      header: 'Start',
      cell: ({ row }) => formatAttendanceTime(row.original.startTime),
      sortFn: 'alphanumeric',
    }),
    columnHelper.accessor('endTime', {
      header: 'End',
      cell: ({ row }) => formatAttendanceTime(row.original.endTime),
      sortFn: 'alphanumeric',
    }),
    columnHelper.accessor('startingLocation', {
      header: 'Start loc.',
      cell: ({ row }) => {
        const location = row.original.startingLocation?.trim();
        if (!location) {
          return <span className="text-muted-foreground">—</span>;
        }
        return <span className="line-clamp-2 max-w-40 text-sm">{location}</span>;
      },
      filterFn: 'includesString',
      sortFn: 'text',
    }),
    columnHelper.accessor('endingLocation', {
      header: 'End loc.',
      cell: ({ row }) => {
        const location = row.original.endingLocation?.trim();
        if (!location) {
          return <span className="text-muted-foreground">—</span>;
        }
        return <span className="line-clamp-2 max-w-40 text-sm">{location}</span>;
      },
      filterFn: 'includesString',
      sortFn: 'text',
    }),
    columnHelper.accessor('kmsTravelled', {
      header: 'Kms',
      cell: ({ row }) => {
        const kms = row.original.kmsTravelled?.trim();
        if (!kms) {
          return <span className="text-muted-foreground">—</span>;
        }
        return <span className="tabular-nums">{kms}</span>;
      },
      sortFn: 'alphanumeric',
    }),
    columnHelper.display({
      id: 'fields',
      header: 'Fields',
      cell: ({ row }) => {
        const fields = row.original.fields;
        if (fields.length === 0) {
          return <span className="text-muted-foreground">—</span>;
        }
        const visible = fields.slice(0, 2);
        const remaining = fields.length - visible.length;
        return (
          <div className="flex max-w-56 flex-wrap gap-1">
            {visible.map((field) => (
              <Badge key={field.id} variant="secondary" className="font-normal">
                {field.name}
              </Badge>
            ))}
            {remaining > 0 ? (
              <Badge variant="outline" className="font-normal">
                +{remaining}
              </Badge>
            ) : null}
          </div>
        );
      },
      enableSorting: false,
    }),
    columnHelper.accessor((row) => row.remarks ?? '', {
      id: 'remarks',
      header: 'Remarks',
      cell: ({ row }) => {
        const remarks = row.original.remarks?.trim();
        if (!remarks) {
          return <span className="text-muted-foreground">—</span>;
        }
        return <span className="line-clamp-2 max-w-56 text-sm">{remarks}</span>;
      },
      filterFn: 'includesString',
      sortFn: 'text',
    }),
    columnHelper.display({
      id: 'actions',
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row, table }) => {
        const meta = table.options.meta as AttendanceTableMeta | undefined;
        return (
          <div className="flex justify-end">
            <MasterRowActions
              onEdit={() => meta?.onEdit?.(row.original)}
              onDelete={() => meta?.onDelete?.(row.original)}
            />
          </div>
        );
      },
      enableSorting: false,
    }),
  ]);
}
