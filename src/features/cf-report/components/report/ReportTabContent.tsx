import { SearchIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useMasterReport } from '@/features/cf-report/api/use-master-report';
import { CfReportTable } from '@/features/cf-report/components/report/cf-report-table';
import { FarmerMobileList } from '@/features/cf-report/components/report/farmer-mobile-list';
import type { CfFarmerEntry } from '@/features/cf-report/types';
import { getApiErrorMessage } from '@/lib/api-client';

const ALL = 'all';

function matchesSearch(entry: CfFarmerEntry, query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [entry.farmer.name, entry.farmer.accountNumber, entry.farmer.mobileNumber]
    .join(' ')
    .toLowerCase()
    .includes(needle);
}

export function ReportTabContent() {
  const { data: report, isPending, isError, error } = useMasterReport();
  const [search, setSearch] = useState('');
  const [station, setStation] = useState(ALL);

  const stations = useMemo(
    () =>
      [...new Set((report?.farmers ?? []).map((entry) => entry.farmer.station.name))].sort(
        (left, right) => left.localeCompare(right, 'en', { sensitivity: 'base', numeric: true }),
      ),
    [report],
  );
  const farmers = useMemo(
    () =>
      (report?.farmers ?? []).filter(
        (entry) =>
          matchesSearch(entry, search) &&
          (station === ALL || entry.farmer.station.name === station),
      ),
    [report, search, station],
  );

  if (isPending && report === undefined) {
    return (
      <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
        <Skeleton className="h-9 w-full rounded-xl sm:max-w-xs" />
        <Skeleton className="h-96 w-full rounded-4xl" />
      </div>
    );
  }

  if (!report) {
    return (
      <p className="text-sm text-destructive">
        {isError ? getApiErrorMessage(error, 'Failed to load the CF report.') : null}
      </p>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-3 sm:gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
        <InputGroup className="w-full sm:max-w-xs">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Filter farmers, account or mobile…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </InputGroup>
        <Select value={station} onValueChange={setStation}>
          <SelectTrigger size="default" className="h-9 w-full sm:h-8 sm:w-48">
            <SelectValue placeholder="All stations" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All stations</SelectItem>
            {stations.map((name) => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground sm:ml-auto">
          {farmers.length} of {report.farmers.length} farmers
        </p>
      </div>

      <div className="hidden md:block">
        <CfReportTable farmers={farmers} />
      </div>
      <div className="md:hidden">
        <FarmerMobileList farmers={farmers} />
      </div>
    </div>
  );
}
