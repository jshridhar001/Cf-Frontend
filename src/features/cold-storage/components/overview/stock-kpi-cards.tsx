import { Boxes, Leaf, type LucideIcon, Ruler } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { formatStockQuantity, type StockTop } from '@/features/cold-storage/lib/stock-overview';
import { cn } from '@/lib/utils';

function KpiCard({
  label,
  value,
  detail,
  icon: Icon,
  emphasize = false,
}: {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  emphasize?: boolean;
}) {
  return (
    <Card className="flex-row items-center gap-3 rounded-2xl px-3.5 py-3 shadow-sm sm:px-4">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="size-4" aria-hidden="true" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[0.6875rem] font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </span>
        <div className="flex items-baseline gap-2">
          <span
            className={cn(
              'truncate text-lg leading-tight font-semibold tabular-nums',
              emphasize && 'text-primary',
            )}
            title={value}
          >
            {value}
          </span>
          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{detail}</span>
        </div>
      </div>
    </Card>
  );
}

function topDetail(top: StockTop | null) {
  return top ? `${formatStockQuantity(top.total)} bags` : 'No stock';
}

export function StockKpiCards({
  viewLabel,
  total,
  topVariety,
  topSize,
}: {
  viewLabel: string;
  total: number;
  topVariety: StockTop | null;
  topSize: StockTop | null;
}) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
      <KpiCard
        label={`Total inventory (${viewLabel.toLowerCase()})`}
        value={formatStockQuantity(total)}
        detail="bags"
        icon={Boxes}
        emphasize
      />
      <KpiCard
        label="Top variety"
        value={topVariety?.name ?? '—'}
        detail={topDetail(topVariety)}
        icon={Leaf}
      />
      <KpiCard
        label="Top bag size"
        value={topSize?.name ?? '—'}
        detail={topDetail(topSize)}
        icon={Ruler}
      />
    </div>
  );
}
