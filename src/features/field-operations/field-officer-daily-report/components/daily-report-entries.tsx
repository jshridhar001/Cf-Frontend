import { Badge } from '@/components/ui/badge';
import {
  formatActivityType,
  formatEntryDetails,
  formatRecordedAt,
  formatReportDate,
} from '@/features/field-operations/field-officer-daily-report/lib/format-daily-report';
import type { DailyReportEntry } from '@/features/field-operations/field-officer-daily-report/types';

interface DailyReportEntriesProps {
  entries: DailyReportEntry[];
  timezone: string;
}

function EntryMeta({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <span>
      <span className="text-muted-foreground">{label}: </span>
      {value}
    </span>
  );
}

export function DailyReportEntries({ entries, timezone }: DailyReportEntriesProps) {
  if (entries.length === 0) {
    return <p className="text-sm text-muted-foreground">No entries.</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {entries.map((entry) => {
        const details = formatEntryDetails(entry);
        const place = [entry.farmer?.station?.name, entry.farmer?.family?.name]
          .filter(Boolean)
          .join(' · ');

        return (
          <li
            key={entry.id}
            className="flex flex-col gap-1.5 rounded-xl border bg-background p-3 text-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="secondary">{formatActivityType(entry.activityType)}</Badge>
              <span className="text-xs text-muted-foreground">
                Recorded {formatRecordedAt(entry.createdAt, timezone)}
              </span>
            </div>
            <div className="font-medium">
              {entry.field ? `${entry.field.name} (${entry.field.acres} ac)` : 'No field'}
            </div>
            <div className="flex flex-col gap-0.5 sm:flex-row sm:flex-wrap sm:gap-x-4">
              <EntryMeta label="Farmer" value={entry.farmer?.name ?? null} />
              <EntryMeta label="Station" value={place || null} />
              <EntryMeta label="Activity date" value={formatReportDate(entry.activityDate)} />
              <EntryMeta label="Details" value={details} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
