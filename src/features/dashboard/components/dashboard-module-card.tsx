import { Link } from '@tanstack/react-router';
import { ArrowUpRight } from 'lucide-react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';
import type { DashboardModule } from '@/features/dashboard/lib/modules';

export function DashboardModuleCard({ module }: { module: DashboardModule }) {
  const Icon = module.icon;

  return (
    <PageCard className="group relative cursor-pointer transition-all hover:bg-muted/30 hover:ring-foreground/15 dark:hover:ring-foreground/20">
      {module.to ? (
        <Link
          to={module.to}
          aria-label={module.title}
          className="absolute inset-0 z-10 rounded-[inherit]"
        />
      ) : null}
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
}
