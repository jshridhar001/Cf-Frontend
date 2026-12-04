import { ClipboardList, FileText, type LucideIcon, Sprout, Truck } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  formatAcres,
  formatBags,
  type ProfileStats,
  percentOf,
} from '@/features/farmers/profile/lib/profile-stats';

function KpiTile({
  icon: Icon,
  label,
  value,
  caption,
  progress,
  isPending,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  caption: string;
  progress?: { value: number; label: string };
  isPending: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-3xl bg-card p-4 shadow-sm ring-1 ring-foreground/5 sm:p-5 dark:ring-foreground/10">
      <div className="flex items-center gap-2.5 text-muted-foreground">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-4" aria-hidden />
        </span>
        <p className="truncate text-sm">{label}</p>
      </div>
      {isPending ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-4 w-32" />
        </div>
      ) : (
        <div className="min-w-0">
          <p className="truncate font-heading text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
            {value}
          </p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">{caption}</p>
        </div>
      )}
      {progress && !isPending ? (
        <div className="flex flex-col gap-1.5">
          <Progress value={progress.value} className="h-1.5" aria-label={progress.label} />
          <p className="text-xs text-muted-foreground tabular-nums">{progress.label}</p>
        </div>
      ) : null}
    </div>
  );
}

export function ProfileKpis({ stats, isPending }: { stats: ProfileStats; isPending: boolean }) {
  const contractedProgress = percentOf(stats.fulfilledBags, stats.contractedBags);

  return (
    <section aria-label="Summary" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <KpiTile
        icon={FileText}
        label="Contracted"
        value={`${formatBags(stats.contractedBags)} bags`}
        caption={`${formatAcres(stats.contractedAcres)} acres · ${stats.contracts} ${
          stats.contracts === 1 ? 'contract' : 'contracts'
        }`}
        progress={
          stats.contractedBags > 0
            ? { value: contractedProgress, label: `${contractedProgress}% fulfilled` }
            : undefined
        }
        isPending={isPending}
      />
      <KpiTile
        icon={ClipboardList}
        label="Requisitions"
        value={String(stats.requisitions.total)}
        caption={`${stats.requisitions.approved} approved · ${stats.requisitions.pending} pending`}
        isPending={isPending}
      />
      <KpiTile
        icon={Truck}
        label="Dispatched"
        value={`${formatBags(stats.dispatches.dispatchedBags)} bags`}
        caption={`${formatBags(stats.dispatches.deliveredBags)} delivered · ${stats.dispatches.inTransit} in transit`}
        isPending={isPending}
      />
      <KpiTile
        icon={Sprout}
        label="Fields"
        value={String(stats.fields.count)}
        caption={`${formatAcres(stats.fields.acres)} acres planted`}
        isPending={isPending}
      />
    </section>
  );
}
