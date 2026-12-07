import { SearchIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { DashboardSkeleton } from '@/features/field-officer-dashboard/components/dashboard-skeleton';
import { FarmerPortfolioList } from '@/features/field-officer-dashboard/components/farmer-portfolio-list';
import { useMonitorOfficerFarmers } from '@/features/field-officer-monitor/api/use-officer-farmers';
import { getApiErrorMessage } from '@/lib/api-client';

function matchesFarmerSearch(
  farmer: {
    name: string;
    accountNumber: string;
    family: { name: string } | null;
    station: { name: string } | null;
  },
  query: string,
) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;

  const haystack = [farmer.name, farmer.accountNumber, farmer.family?.name, farmer.station?.name]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return haystack.includes(normalized);
}

export function FarmersTab({ officerId }: { officerId: string }) {
  const farmersQuery = useMonitorOfficerFarmers(officerId);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredFarmers = useMemo(() => {
    const farmers = farmersQuery.data ?? [];
    return farmers.filter((farmer) => matchesFarmerSearch(farmer, searchQuery));
  }, [farmersQuery.data, searchQuery]);

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Assigned farmers</CardTitle>
        <CardDescription className="hidden sm:block">
          Farmers whose fields are assigned to this officer, with per-field activity counts.
        </CardDescription>
      </PageCardHeader>
      <PageCardContent className="flex flex-col gap-4">
        {farmersQuery.isPending ? <DashboardSkeleton /> : null}

        {farmersQuery.isError ? (
          <p role="alert" className="text-sm text-destructive">
            {getApiErrorMessage(farmersQuery.error, 'Could not load assigned farmers.')}
          </p>
        ) : null}

        {farmersQuery.isSuccess ? (
          <>
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search farmers, family, or station"
                className="h-11 pl-9"
                aria-label="Search farmers"
              />
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <p className="text-sm text-muted-foreground">
                Fields assigned to this officer determine the farmer list.
              </p>
              <p className="text-xs text-muted-foreground tabular-nums sm:text-sm">
                {filteredFarmers.length} of {farmersQuery.data.length}
              </p>
            </div>

            <FarmerPortfolioList
              farmers={filteredFarmers}
              searchQuery={searchQuery}
              emptyDescription="Fields assigned to this officer will show their farmers here."
            />
          </>
        ) : null}
      </PageCardContent>
    </PageCard>
  );
}
