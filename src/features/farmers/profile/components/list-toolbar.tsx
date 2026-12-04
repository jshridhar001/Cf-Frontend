import { LayoutGrid, type LucideIcon, Table2 } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export type ListLayout = 'table' | 'cards';

function isListLayout(value: unknown): value is ListLayout {
  return value === 'table' || value === 'cards';
}

/** Title row with a Table / Cards switch, shared by the profile list tabs. */
export function ListToolbar({
  icon: Icon,
  title,
  count,
  layout,
  onLayoutChange,
}: {
  icon: LucideIcon;
  title: string;
  count: number;
  layout: ListLayout;
  onLayoutChange: (layout: ListLayout) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border bg-card px-3 py-2.5 sm:px-4">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4" aria-hidden />
        </div>
        <p className="truncate text-sm font-medium">
          {title}
          <span className="ml-2 font-normal text-muted-foreground tabular-nums">{count}</span>
        </p>
      </div>
      <Tabs
        value={layout}
        onValueChange={(value) => {
          if (isListLayout(value)) onLayoutChange(value);
        }}
      >
        <TabsList className="h-11 min-h-11 w-fit group-data-horizontal/tabs:h-11 md:h-9 md:min-h-9 md:group-data-horizontal/tabs:h-9">
          <TabsTrigger value="table" aria-label="Table layout" className="gap-1.5 px-2.5">
            <Table2 />
            <span className="hidden sm:inline">Table</span>
          </TabsTrigger>
          <TabsTrigger value="cards" aria-label="Cards layout" className="gap-1.5 px-2.5">
            <LayoutGrid />
            <span className="hidden sm:inline">Cards</span>
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}
