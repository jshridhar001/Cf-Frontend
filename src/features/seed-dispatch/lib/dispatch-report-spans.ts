import {
  type DispatchReportRow,
  dispatchStopKey,
} from '@/features/seed-dispatch/lib/dispatch-report-rows';

export type SpanLevel = 'dispatch' | 'stop' | 'line';

export type SpanPlacement = { kind: 'start'; span: number } | { kind: 'covered' };

export type SpanRowInput = {
  id: string;
  isGrouped: boolean;
  original: DispatchReportRow;
};

export type RowSpanPlacements = Record<SpanLevel, SpanPlacement>;

function markRun(
  map: Map<string, RowSpanPlacements>,
  rows: SpanRowInput[],
  start: number,
  end: number,
  level: SpanLevel,
  keyOf: (row: SpanRowInput) => string,
) {
  let cursor = start;
  while (cursor < end) {
    const key = keyOf(rows[cursor]!);
    let next = cursor + 1;
    while (next < end && keyOf(rows[next]!) === key) next += 1;

    const span = next - cursor;
    for (let index = cursor; index < next; index += 1) {
      const row = rows[index]!;
      const current = map.get(row.id) ?? {
        dispatch: { kind: 'covered' as const },
        stop: { kind: 'covered' as const },
        line: { kind: 'start' as const, span: 1 },
      };

      current[level] = index === cursor ? { kind: 'start', span } : { kind: 'covered' };
      map.set(row.id, current);
    }

    cursor = next;
  }
}

/**
 * Builds contiguous-run rowspan placements for leaf rows in display order.
 * Grouped TanStack rows break runs and are omitted from the map.
 */
export function buildDispatchSpanMap(rows: SpanRowInput[]): Map<string, RowSpanPlacements> {
  const map = new Map<string, RowSpanPlacements>();

  let segmentStart = -1;

  const flush = (end: number) => {
    if (segmentStart < 0 || segmentStart >= end) return;
    const segment = rows.slice(segmentStart, end);
    markRun(map, rows, segmentStart, end, 'dispatch', (row) => row.original.dispatch.id);
    markRun(map, rows, segmentStart, end, 'stop', (row) => dispatchStopKey(row.original));
    for (const row of segment) {
      const current = map.get(row.id) ?? {
        dispatch: { kind: 'covered' as const },
        stop: { kind: 'covered' as const },
        line: { kind: 'start' as const, span: 1 },
      };
      current.line = { kind: 'start', span: 1 };
      map.set(row.id, current);
    }
    segmentStart = -1;
  };

  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index]!;
    if (row.isGrouped) {
      flush(index);
      continue;
    }
    if (segmentStart < 0) segmentStart = index;
  }
  flush(rows.length);

  return map;
}

export function spanPlacementFor(
  placements: RowSpanPlacements | undefined,
  level: SpanLevel | undefined,
): SpanPlacement {
  const resolved = level ?? 'line';
  return placements?.[resolved] ?? { kind: 'start', span: 1 };
}
