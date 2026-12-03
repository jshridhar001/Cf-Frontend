import { ArrowUpRight } from 'lucide-react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';
import { FIELD_OPERATION_CARDS } from '@/features/field-operations/lib/modules';

export function FieldOperationsPage() {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="scroll-m-20 text-2xl font-semibold tracking-tight sm:text-3xl">
          Field Operations
        </h1>
        <p className="hidden text-sm text-muted-foreground sm:block">
          Select an activity or report to manage plantations, visits, and field work.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {FIELD_OPERATION_CARDS.map((card) => {
          const Icon = card.icon;

          return (
            <PageCard
              key={card.id}
              className="group relative transition-all hover:bg-muted/30 hover:ring-foreground/15 dark:hover:ring-foreground/20"
            >
              <PageCardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary/15">
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-base font-semibold tracking-tight sm:text-lg">
                    {card.title}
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
                <CardDescription className="leading-relaxed">{card.description}</CardDescription>
              </PageCardContent>
            </PageCard>
          );
        })}
      </div>
    </div>
  );
}
