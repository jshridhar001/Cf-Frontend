import type {
  SeedDispatch,
  SeedDispatchSizeLine,
  SeedDispatchStop,
} from '@/features/seed-dispatch/types';

export type DispatchReportRow = {
  id: string;
  dispatch: SeedDispatch;
  stop: SeedDispatchStop | null;
  line: SeedDispatchSizeLine | null;
  lineIndex: number;
  lineCount: number;
};

export function dispatchStopKey(row: Pick<DispatchReportRow, 'dispatch' | 'stop'>) {
  return row.stop?.id ?? `${row.dispatch.id}:nostop`;
}

export function dispatchReportRows(dispatches: SeedDispatch[]): DispatchReportRow[] {
  return dispatches.flatMap((dispatch): DispatchReportRow[] => {
    const stops = dispatch.dispatchRequisitions.length > 0 ? dispatch.dispatchRequisitions : [null];

    return stops.flatMap((stop): DispatchReportRow[] => {
      const sizeLines = stop && stop.sizeLines.length > 0 ? stop.sizeLines : [null];
      const lineCount = sizeLines.length;

      return sizeLines.map((line, lineIndex) => ({
        id: line?.id ?? (stop ? `${stop.id}:empty` : `${dispatch.id}:empty`),
        dispatch,
        stop,
        line,
        lineIndex,
        lineCount,
      }));
    });
  });
}
