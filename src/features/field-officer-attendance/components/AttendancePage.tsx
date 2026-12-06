import { PlusIcon } from 'lucide-react';
import { useState } from 'react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { HistoryBackButton } from '@/components/history-back-button';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Button } from '@/components/ui/button';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';
import { useMe } from '@/features/auth/api/use-me';
import { canAccessAdminRoutes } from '@/features/auth/lib/authorization';
import { useAttendances } from '@/features/field-officer-attendance/api/use-attendances';
import { AttendanceTable } from '@/features/field-officer-attendance/components/attendance-table';
import { CreateAttendanceDrawer } from '@/features/field-officer-attendance/components/create-attendance-drawer';
import { DeleteAttendanceDialog } from '@/features/field-officer-attendance/components/delete-attendance-dialog';
import { EditAttendanceDrawer } from '@/features/field-officer-attendance/components/edit-attendance-drawer';
import type { FieldOfficerAttendance } from '@/features/field-officer-attendance/types';
import { getApiErrorMessage } from '@/lib/api-client';

interface AttendancePageProps {
  createOpen: boolean;
  onCreateOpenChange: (open: boolean) => void;
}

export function AttendancePage({ createOpen, onCreateOpenChange }: AttendancePageProps) {
  const { data: me } = useMe();
  const showOfficer = canAccessAdminRoutes(me?.user.role);
  const { data: attendances, isPending, isError, error } = useAttendances();
  const [editing, setEditing] = useState<FieldOfficerAttendance | null>(null);
  const [deleting, setDeleting] = useState<FieldOfficerAttendance | null>(null);

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <HistoryBackButton fallbackTo="/dashboard" />
      <PageCard>
        <PageCardHeader className="has-data-[slot=card-action]:grid-cols-[1fr_auto] md:has-data-[slot=card-action]:grid-cols-1">
          <CardTitle>Field Officer Attendance</CardTitle>
          <CardDescription className="hidden sm:block">
            Log daily start and end times, optional fields visited, and remarks.
          </CardDescription>
          <CardAction className="flex items-center gap-1 md:hidden">
            <Button
              type="button"
              size="icon"
              className="min-h-11 min-w-11"
              aria-label="Log attendance"
              onClick={() => onCreateOpenChange(true)}
            >
              <PlusIcon />
            </Button>
          </CardAction>
        </PageCardHeader>
        <PageCardContent>
          {isPending && attendances === undefined ? <DataTableSkeleton /> : null}

          {isError && attendances === undefined ? (
            <p className="text-sm text-destructive">{getApiErrorMessage(error)}</p>
          ) : null}

          {attendances !== undefined ? (
            <AttendanceTable
              data={attendances}
              showOfficer={showOfficer}
              onAdd={() => onCreateOpenChange(true)}
              onEdit={setEditing}
              onDelete={setDeleting}
            />
          ) : null}
        </PageCardContent>

        <CreateAttendanceDrawer open={createOpen} onOpenChange={onCreateOpenChange} />
        <EditAttendanceDrawer
          attendance={editing}
          open={editing !== null}
          onOpenChange={(open) => {
            if (!open) setEditing(null);
          }}
        />
        <DeleteAttendanceDialog
          attendance={deleting}
          open={deleting !== null}
          onOpenChange={(open) => {
            if (!open) setDeleting(null);
          }}
        />
      </PageCard>
    </div>
  );
}
