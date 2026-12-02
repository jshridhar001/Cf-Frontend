import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { CardTitle } from '@/components/ui/card';
import type { AttentionFinding } from '@/features/seed-contract/lib/compute-seed-contract-analytics';
import { formatCount } from '@/features/seed-contract/lib/format-analytics';

export function NeedsAttention({ findings }: { findings: AttentionFinding[] }) {
  if (findings.length === 0) return null;

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Needs attention</CardTitle>
      </PageCardHeader>
      <PageCardContent>
        <ul className="flex flex-col gap-3">
          {findings.map((finding) => (
            <li key={finding.id} className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-col">
                <span className="text-sm font-medium">{finding.title}</span>
                <span className="text-sm text-muted-foreground">{finding.detail}</span>
              </div>
              <Badge variant="secondary" className="shrink-0 tabular-nums">
                {formatCount(finding.count)}
              </Badge>
            </li>
          ))}
        </ul>
      </PageCardContent>
    </PageCard>
  );
}
