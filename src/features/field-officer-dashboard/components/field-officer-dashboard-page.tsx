import { SearchIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Input } from '@/components/ui/input';
import { useMe } from '@/features/auth/api/use-me';
import { useFieldSummary } from '@/features/field-officer-dashboard/api/use-field-summary';
import { useOfficerFarmers } from '@/features/field-officer-dashboard/api/use-officer-farmers';
import { DashboardSkeleton } from '@/features/field-officer-dashboard/components/dashboard-skeleton';
import { FarmerPortfolioList } from '@/features/field-officer-dashboard/components/farmer-portfolio-list';
import { SummaryOperationsCard } from '@/features/field-officer-dashboard/components/summary-operations-card';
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

  const haystack = [
    farmer.name,
    farmer.accountNumber,
    farmer.family?.name,
    farmer.station?.name,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return haystack.includes(normalized);
}

export function FieldOfficerDashboardPage() {
  const { data: me } = useMe();
  const farmersQuery = useOfficerFarmers();
  const summaryQuery = useFieldSummary();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredFarmers = useMemo(() => {
    const farmers = farmersQuery.data ?? [];
    return farmers.filter((farmer) => matchesFarmerSearch(farmer, searchQuery));
  }, [farmersQuery.data, searchQuery]);

  if (farmersQuery.isPending || summaryQuery.isPending) {
    return <DashboardSkeleton />;
  }

  if (farmersQuery.isError || summaryQuery.isError) {
    const message = getApiErrorMessage(
      farmersQuery.error ?? summaryQuery.error,
      'Could not load your dashboard. Please try again.',
    );

    return (
      <div className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-6">
        <h1 className="scroll-m-20 text-2xl font-semibold tracking-tight sm:text-3xl">Dashboard</h1>
        <p className="text-sm text-destructive">{message}</p>
      </div>
    );
  }

  const firstName = me?.user.name?.split(/\s+/)[0];
  const greeting = firstName ? `Welcome back, ${firstName}` : 'Welcome back';

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="scroll-m-20 text-2xl font-semibold tracking-tight sm:text-3xl">Dashboard</h1>
        <p className="text-sm text-muted-foreground">{greeting}</p>
        <p className="hidden text-sm text-muted-foreground sm:block">
          Your assigned farmers, fields, and field-activity entries at a glance.
        </p>
      </div>

      <SummaryOperationsCard summary={summaryQuery.data} />

      <div className="flex flex-col gap-3">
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

        <div className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-heading text-lg font-semibold tracking-tight sm:text-xl">Farmers</h2>
            <p className="text-xs text-muted-foreground tabular-nums sm:text-sm">
              {filteredFarmers.length} of {farmersQuery.data.length}
            </p>
          </div>
          <p className="text-sm text-muted-foreground">
            These are the farmers whose fields have been registered by you.
          </p>
        </div>

        <FarmerPortfolioList farmers={filteredFarmers} searchQuery={searchQuery} />
      </div>
    </div>
  );
}
