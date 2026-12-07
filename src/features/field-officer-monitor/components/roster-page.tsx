import { Link } from '@tanstack/react-router';
import {
  CalendarClockIcon,
  ClipboardListIcon,
  LandPlotIcon,
  SearchIcon,
  UsersIcon,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { formatAttendanceDate } from '@/features/field-officer-attendance/lib/format-attendance';
import { useMonitorRoster } from '@/features/field-officer-monitor/api/use-roster';
import { countLabel, formatAcres, formatCount } from '@/features/field-officer-monitor/lib/format';
import type { MonitorRosterOfficer } from '@/features/field-officer-monitor/types';
import { getApiErrorMessage } from '@/lib/api-client';
import { cn } from '@/lib/utils';

function matchesOfficer(officer: MonitorRosterOfficer, query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  return `${officer.name} ${officer.email}`.toLowerCase().includes(normalized);
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof UsersIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2 text-sm">
      <Icon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
      <span className="truncate text-muted-foreground">{label}</span>
      <span className="ml-auto font-medium tabular-nums text-foreground">{value}</span>
    </div>
  );
}

function OfficerCard({ officer }: { officer: MonitorRosterOfficer }) {
  return (
    <Link
      to="/field_officer_monitor/$officerId/overview"
      params={{ officerId: officer.id }}
      className={cn(
        'group flex flex-col gap-4 rounded-2xl border bg-card p-4 transition-colors',
        'hover:border-primary/40 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate font-heading text-lg font-semibold tracking-tight group-hover:text-primary">
            {officer.name}
          </h2>
          <p className="truncate text-sm text-muted-foreground">{officer.email}</p>
        </div>
        {officer.banned ? <Badge variant="destructive">Banned</Badge> : null}
      </div>

      <div className="grid gap-2">
        <Stat icon={UsersIcon} label="Farmers" value={formatCount(officer.farmerCount)} />
        <Stat
          icon={LandPlotIcon}
          label="Fields"
          value={`${formatCount(officer.fieldCount)} · ${formatAcres(officer.fieldAcres)} ac`}
        />
        <Stat
          icon={ClipboardListIcon}
          label="Open tasks"
          value={formatCount(officer.openTaskCount)}
        />
        <Stat
          icon={CalendarClockIcon}
          label="Last attendance"
          value={
            officer.lastAttendanceDate
              ? (formatAttendanceDate(officer.lastAttendanceDate) ?? officer.lastAttendanceDate)
              : '—'
          }
        />
      </div>

      <p className="text-xs text-muted-foreground">
        {countLabel(officer.recentEntryCount, 'entry', 'entries')} in the last 7 days
      </p>
    </Link>
  );
}

const ROSTER_SKELETON_KEYS = ['a', 'b', 'c', 'd', 'e', 'f'] as const;

function RosterSkeleton() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {ROSTER_SKELETON_KEYS.map((key) => (
        <Skeleton key={key} className="h-52 rounded-2xl" />
      ))}
    </div>
  );
}

export function FieldOfficerMonitorRosterPage() {
  const rosterQuery = useMonitorRoster();
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(() => {
    const officers = rosterQuery.data ?? [];
    return officers.filter((officer) => matchesOfficer(officer, searchQuery));
  }, [rosterQuery.data, searchQuery]);

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="scroll-m-20 text-2xl font-semibold tracking-tight sm:text-3xl">
          Field Officer Monitor
        </h1>
        <p className="text-sm text-muted-foreground">
          Attendance, assigned farmers, field entries, and tasks for every field officer.
        </p>
      </div>

      <PageCard>
        <PageCardHeader>
          <CardTitle>Officers</CardTitle>
          <CardDescription className="hidden sm:block">
            Select an officer to open their full report card.
          </CardDescription>
        </PageCardHeader>
        <PageCardContent className="flex flex-col gap-4">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by name or email"
              className="h-11 pl-9"
              aria-label="Search field officers"
            />
          </div>

          {rosterQuery.isPending ? <RosterSkeleton /> : null}

          {rosterQuery.isError ? (
            <p role="alert" className="text-sm text-destructive">
              {getApiErrorMessage(rosterQuery.error, 'Could not load field officers.')}
            </p>
          ) : null}

          {rosterQuery.isSuccess ? (
            filtered.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {searchQuery.trim() ? 'No officers match your search.' : 'No field officers found.'}
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((officer) => (
                  <OfficerCard key={officer.id} officer={officer} />
                ))}
              </div>
            )
          ) : null}
        </PageCardContent>
      </PageCard>
    </div>
  );
}
