import { useMemo, useState } from 'react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardDescription, CardTitle } from '@/components/ui/card';
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemHeader,
  ItemTitle,
} from '@/components/ui/item';
import { ActivityReportActions } from '@/features/field-operations/components/report/ActivityReportActions';
import { ActivityReportTableView } from '@/features/field-operations/components/report/activity-report-table';
import {
  ReportFamilyLink,
  ReportFarmerLink,
  ReportFieldLink,
} from '@/features/field-operations/components/report/report-entity-links';
import { useActivityReportTable } from '@/features/field-operations/components/report/use-activity-report-table';
import { useFieldTasks } from '@/features/field-operations/field-task/api/use-field-tasks';
import { FieldTaskStatusBadge } from '@/features/field-operations/field-task/components/data-entries/task-cells';
import {
  createFieldTaskReportColumns,
  FIELD_TASK_DATE_COLUMN_IDS,
  FIELD_TASK_DECIMAL_COLUMN_IDS,
  FIELD_TASK_SUM_COLUMN_IDS,
} from '@/features/field-operations/field-task/components/report/report-columns';
import { fieldTaskReportColumnPreferences } from '@/features/field-operations/field-task/lib/report-column-preferences';
import type { FieldTask } from '@/features/field-operations/field-task/types';
import { formatActivityReportDate } from '@/features/field-operations/lib/report/format-report-date';
import {
  formatReportDecimal,
  sumNumericField,
} from '@/features/field-operations/lib/report/report-aggregates';
import { getApiErrorMessage } from '@/lib/api-client';
import { formatUpTo2Decimals } from '@/lib/format-number';
import type { ReportDateBasisOption } from '@/lib/report-date-range';

const ROW_NOUN = { singular: 'task', plural: 'tasks' } as const;

const FIELD_TASK_DATE_BASIS_OPTIONS: ReadonlyArray<ReportDateBasisOption> = [
  { value: 'createdAt', label: 'system_entry_date' },
  { value: 'activityDate', label: 'Due date' },
];

const EXCEL_CONFIG = {
  title: 'Field Tasks Report',
  sheetName: 'Field tasks',
  fileNamePrefix: 'field-tasks-report',
  rowNoun: ROW_NOUN,
  sumColumnIds: FIELD_TASK_SUM_COLUMN_IDS,
  decimalColumnIds: FIELD_TASK_DECIMAL_COLUMN_IDS,
  dateColumnIds: FIELD_TASK_DATE_COLUMN_IDS,
  columnWidths: {
    family: 22,
    farmer: 26,
    station: 18,
    field: 18,
    task: 24,
    officer: 22,
    dueDate: 14,
    status: 14,
    progress: 12,
    createdAt: 22,
  },
  sumValue: (columnId: string, leaves: unknown[]) => {
    const rows = leaves as FieldTask[];
    if (columnId === 'progress') return sumNumericField(rows, (row) => row.progress);
    return null;
  },
};

function ReportReady({ tasks }: { tasks: FieldTask[] }) {
  const columns = useMemo(() => createFieldTaskReportColumns(), []);
  const dateAccessors = useMemo(
    () => ({
      createdAt: (row: FieldTask) => row.createdAt,
      activityDate: (row: FieldTask) => row.dueDate,
    }),
    [],
  );
  const table = useActivityReportTable({
    data: tasks,
    columns,
    preferences: fieldTaskReportColumnPreferences,
    dateAccessors,
    dateBasisOptions: FIELD_TASK_DATE_BASIS_OPTIONS,
  });
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);

  const filteredLeaves = table
    .getFilteredRowModel()
    .flatRows.filter((row) => !row.getIsGrouped())
    .map((row) => row.original);
  const progressTotal = sumNumericField(filteredLeaves, (row) => row.progress);

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <ActivityReportActions
        table={table}
        preferences={fieldTaskReportColumnPreferences}
        excelConfig={EXCEL_CONFIG}
        displayedRowCount={displayedRowCount}
        rowNoun={ROW_NOUN}
      />
      <ActivityReportTableView
        table={table}
        rowNoun={ROW_NOUN}
        sumColumnIds={FIELD_TASK_SUM_COLUMN_IDS}
        onDisplayedRowCountChange={setDisplayedRowCount}
        renderFooterCell={(columnId, index) => {
          if (index === 0) return 'Total';
          if (columnId === 'progress') return `${formatReportDecimal(progressTotal)}%`;
          return null;
        }}
        mobileTotals={
          <>
            <span className="font-medium">Total</span>
            <span className="text-muted-foreground">
              {' '}
              · progress sum {formatReportDecimal(progressTotal)}%
            </span>
          </>
        }
        renderMobileItem={(task) => (
          <Item variant="outline" size="sm" className="items-start">
            <ItemHeader className="gap-3">
              <ItemContent className="min-w-0">
                <ItemTitle>
                  <ReportFarmerLink
                    farmerId={task.field.farmer.id}
                    name={task.field.farmer.name}
                  />
                </ItemTitle>
                <ItemDescription className="flex flex-wrap items-center gap-x-1">
                  <span>{task.field.farmer.station.name}</span>
                  {task.field.farmer.family ? (
                    <>
                      <span>·</span>
                      <ReportFamilyLink
                        familyId={task.field.farmer.family.id}
                        name={task.field.farmer.family.name}
                      />
                    </>
                  ) : null}
                  <span>·</span>
                  <ReportFieldLink
                    farmerId={task.field.farmer.id}
                    fieldId={task.field.id}
                    name={task.field.name}
                  />
                </ItemDescription>
              </ItemContent>
              <FieldTaskStatusBadge status={task.status} />
            </ItemHeader>
            <ItemContent>
              <ItemDescription>{task.name}</ItemDescription>
              <ItemDescription>
                Due {formatActivityReportDate(task.dueDate) ?? '—'} ·{' '}
                {formatUpTo2Decimals(task.progress)}%
              </ItemDescription>
              <ItemDescription>{task.assignedOfficer?.name ?? 'Unassigned'}</ItemDescription>
            </ItemContent>
          </Item>
        )}
      />
    </div>
  );
}

export function ReportTabContent() {
  const { data: tasks, isPending, isError, error } = useFieldTasks();

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Report</CardTitle>
        <CardDescription className="hidden sm:block">
          Build a read-only view with filters and grouping for field officer tasks.
        </CardDescription>
      </PageCardHeader>
      <PageCardContent>
        {isPending && tasks === undefined ? <DataTableSkeleton /> : null}

        {isError && tasks === undefined ? (
          <p className="text-sm text-destructive">{getApiErrorMessage(error)}</p>
        ) : null}

        {tasks !== undefined ? <ReportReady tasks={tasks} /> : null}
      </PageCardContent>
    </PageCard>
  );
}
