import {
  ArrowLeftRight,
  ArrowUpRight,
  ClipboardList,
  FileText,
  type LucideIcon,
  Sprout,
  Truck,
  Warehouse,
} from 'lucide-react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';

type DashboardModule = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

const DASHBOARD_MODULES: readonly DashboardModule[] = [
  {
    id: 'seed-contracts',
    title: 'Seed Contracts',
    description: 'Manage grower agreements, seasonal commitments, and contract documentation.',
    icon: FileText,
  },
  {
    id: 'seed-requisitions',
    title: 'Seed Requisitions',
    description: 'Track seed demand requests, variety allocations, and approval workflows.',
    icon: ClipboardList,
  },
  {
    id: 'seed-dispatches',
    title: 'Seed Dispatches',
    description: 'Schedule seed deliveries, monitor dispatch lots, and confirm receipts.',
    icon: Truck,
  },
  {
    id: 'field-operations',
    title: 'Field Operations',
    description: 'Oversee plantations, field visits, crop inspections, and agronomic activities.',
    icon: Sprout,
  },
  {
    id: 'cold-storage',
    title: 'Cold Storage',
    description: 'Monitor cold store inventory, gate passes, and facility storage status.',
    icon: Warehouse,
  },
  {
    id: 'transfer-stock',
    title: 'Transfer Stock',
    description: 'Coordinate stock transfers between facilities, growers, and storage locations.',
    icon: ArrowLeftRight,
  },
] as const;

export function DashboardPage() {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="scroll-m-20 text-2xl font-semibold tracking-tight sm:text-3xl">Dashboard</h1>
        <p className="hidden text-sm text-muted-foreground sm:block">
          Select a module to manage contract farming operations.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {DASHBOARD_MODULES.map((module) => {
          const Icon = module.icon;

          return (
            <PageCard
              key={module.id}
              className="group cursor-pointer transition-all hover:bg-muted/30 hover:ring-foreground/15 dark:hover:ring-foreground/20"
            >
              <PageCardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary/15">
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-base font-semibold tracking-tight sm:text-lg">
                    {module.title}
                  </CardTitle>
                </div>
                <CardAction>
                  <ArrowUpRight
                    className="size-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                    aria-hidden="true"
                  />
                </CardAction>
              </PageCardHeader>
              <PageCardContent>
                <CardDescription className="leading-relaxed">{module.description}</CardDescription>
              </PageCardContent>
            </PageCard>
          );
        })}
      </div>
    </div>
  );
}
