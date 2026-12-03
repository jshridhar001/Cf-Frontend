import { useMemo, useState } from 'react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  ALL_GENERATIONS,
  buildStockOverview,
  type GenerationFilter,
  grandTotal,
  STOCK_VIEWS,
  type StockView,
  stockViewLabel,
  topRow,
  topSize,
  visibleSizes,
} from '@/features/cold-storage/lib/stock-overview';
import { useFacilities } from '@/features/master/api/use-facilities';
import { useAllFacilityStock } from '@/features/master/api/use-facility-stock';
import { useGenerations } from '@/features/master/api/use-generations';
import { useSeedSizes } from '@/features/master/api/use-seed-sizes';
import { useVarieties } from '@/features/master/api/use-varieties';
import { getApiErrorMessage } from '@/lib/api-client';
import { StockKpiCards } from './stock-kpi-cards';
import { StockMatrixTable } from './stock-overview-tables';

export function OverviewTabContent() {
  const stockQuery = useAllFacilityStock();
  const facilitiesQuery = useFacilities();
  const varietiesQuery = useVarieties();
  const sizesQuery = useSeedSizes();
  const generationsQuery = useGenerations();
  const [generationId, setGenerationId] = useState<GenerationFilter>(ALL_GENERATIONS);
  const [view, setView] = useState<StockView>('current');

  const queries = [stockQuery, facilitiesQuery, varietiesQuery, sizesQuery, generationsQuery];
  const failed = queries.find((query) => query.isError && query.data === undefined);
  const ready = queries.every((query) => query.data !== undefined);

  const overview = useMemo(
    () =>
      stockQuery.data &&
      facilitiesQuery.data &&
      varietiesQuery.data &&
      sizesQuery.data &&
      generationsQuery.data
        ? buildStockOverview(stockQuery.data, {
            facilities: facilitiesQuery.data,
            varieties: varietiesQuery.data,
            sizes: sizesQuery.data,
            generations: generationsQuery.data,
          })
        : null,
    [
      stockQuery.data,
      facilitiesQuery.data,
      varietiesQuery.data,
      sizesQuery.data,
      generationsQuery.data,
    ],
  );

  const activeGenerationId =
    generationId === ALL_GENERATIONS ||
    overview?.generations.some((generation) => generation.id === generationId)
      ? generationId
      : ALL_GENERATIONS;

  const sizes = overview
    ? visibleSizes(overview.varietyRows, overview.sizes, activeGenerationId, view)
    : [];

  return (
    <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
      {!ready && !failed ? <DataTableSkeleton /> : null}

      {failed ? (
        <p className="text-sm text-destructive">{getApiErrorMessage(failed.error)}</p>
      ) : null}

      {overview ? (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Tabs value={activeGenerationId} onValueChange={setGenerationId}>
              <TabsList className="w-full justify-start overflow-x-auto sm:w-fit">
                <TabsTrigger value={ALL_GENERATIONS} className="shrink-0">
                  All
                </TabsTrigger>
                {overview.generations.map((generation) => (
                  <TabsTrigger key={generation.id} value={generation.id} className="shrink-0">
                    {generation.name}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <Tabs value={view} onValueChange={(value) => setView(value as StockView)}>
              <TabsList className="w-full sm:w-fit">
                {STOCK_VIEWS.map((item) => (
                  <TabsTrigger key={item} value={item} className="sm:px-6">
                    {stockViewLabel(item)}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          <StockKpiCards
            viewLabel={stockViewLabel(view)}
            total={grandTotal(overview.varietyRows, sizes, activeGenerationId, view)}
            topVariety={topRow(overview.varietyRows, sizes, activeGenerationId, view)}
            topSize={topSize(overview.varietyRows, sizes, activeGenerationId, view)}
          />

          <StockMatrixTable
            title="Stock summary"
            description={`${stockViewLabel(view)} bags for each variety and size.`}
            nameHeader="Varieties"
            rows={overview.varietyRows}
            sizes={sizes}
            generationId={activeGenerationId}
            view={view}
          />
          <StockMatrixTable
            title="Facility wise"
            description={`${stockViewLabel(view)} bags for each cold storage facility and size.`}
            nameHeader="Facility"
            rows={overview.facilityRows}
            sizes={sizes}
            generationId={activeGenerationId}
            view={view}
          />
        </>
      ) : null}
    </div>
  );
}
