import { Link } from '@tanstack/react-router';
import { createColumnHelper } from '@tanstack/react-table';
import { Pencil } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { FieldTask } from '@/features/field-operations/field-task/types';
import type { TaskTableFeatures } from '@/features/task-manager/components/data-table-features';
import { isEditableTask } from '@/features/task-manager/components/edit-task-dialog';
import type { TaskListItem } from '@/features/task-manager/lib/task-view';

const columnHelper = createColumnHelper<TaskTableFeatures, TaskListItem>();

function TaskStatusBadge({ item }: { item: TaskListItem }) {
  return (
    <Badge variant="outline" className={item.status.className}>
      {item.status.label}
    </Badge>
  );
}

function FieldLink({ item, linked }: { item: TaskListItem; linked: boolean }) {
  if (!linked) return <span className="font-medium">{item.fieldName}</span>;
  return (
    <Link
      to="/farmers/$id/fields/$fieldId"
      params={{ id: item.task.field.farmerId, fieldId: item.task.fieldId }}
      className="font-medium text-primary hover:underline"
    >
      {item.fieldName}
    </Link>
  );
}

function FarmerLink({ item, linked }: { item: TaskListItem; linked: boolean }) {
  if (!linked) return <span className="font-medium uppercase">{item.farmerName}</span>;
  return (
    <Link
      to="/farmers/$id"
      params={{ id: item.task.field.farmerId }}
      className="font-medium text-primary uppercase hover:underline"
    >
      {item.farmerName}
    </Link>
  );
}

function OfficerLink({ item }: { item: TaskListItem }) {
  const officerId = item.task.assignedOfficerId;
  if (!officerId) return <span className="font-medium">{item.officerName}</span>;
  return (
    <Link
      to="/field_officer_monitor/$officerId/tasks"
      params={{ officerId }}
      className="font-medium text-primary hover:underline"
    >
      {item.officerName}
    </Link>
  );
}

export type TaskColumnOptions = {
  showOfficer: boolean;
  /** Link field and farmer names to their profiles (head-office roles only). */
  linkFarmers: boolean;
  /** Adds an edit action for open tasks (head office only). */
  onEdit?: (task: FieldTask) => void;
};

export const TASK_ACTIONS_COLUMN_ID = 'actions';

export function createTaskColumns({ showOfficer, linkFarmers, onEdit }: TaskColumnOptions) {
  return columnHelper.columns([
    columnHelper.accessor((row) => row.activityLabel, {
      id: 'task',
      header: 'Task',
      meta: { filterLabel: 'Task' },
      cell: ({ row }) => <span className="font-medium">{row.original.activityLabel}</span>,
    }),
    columnHelper.accessor((row) => row.fieldName, {
      id: 'field',
      header: 'Field',
      meta: { filterLabel: 'Field' },
      cell: ({ row }) => <FieldLink item={row.original} linked={linkFarmers} />,
    }),
    columnHelper.accessor((row) => row.fieldAcres, {
      id: 'acres',
      header: 'Acres',
      meta: { filterLabel: 'Acres' },
      cell: ({ row }) => <span className="tabular-nums">{row.original.fieldAcres}</span>,
    }),
    columnHelper.accessor((row) => row.farmerName, {
      id: 'farmer',
      header: 'Farmer',
      meta: { filterLabel: 'Farmer' },
      cell: ({ row }) => <FarmerLink item={row.original} linked={linkFarmers} />,
    }),
    ...(showOfficer
      ? [
          columnHelper.accessor((row) => row.officerName, {
            id: 'officer',
            header: 'Officer',
            meta: { filterLabel: 'Officer' },
            cell: ({ row }) => <OfficerLink item={row.original} />,
          }),
        ]
      : []),
    columnHelper.accessor((row) => row.dueLabel, {
      id: 'dueDate',
      header: 'Due date',
      meta: { filterLabel: 'Due date' },
      cell: ({ row }) => (
        <time className="tabular-nums" dateTime={row.original.task.dueDate}>
          {row.original.dueLabel}
        </time>
      ),
    }),
    columnHelper.accessor((row) => row.status.label, {
      id: 'status',
      header: 'Status',
      meta: { filterLabel: 'Status' },
      cell: ({ row }) => <TaskStatusBadge item={row.original} />,
    }),
    ...(onEdit
      ? [
          columnHelper.display({
            id: TASK_ACTIONS_COLUMN_ID,
            header: () => <span className="sr-only">Actions</span>,
            enableHiding: false,
            enableGrouping: false,
            cell: ({ row }) =>
              isEditableTask(row.original.task) ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Edit due date or officer"
                  title="Edit due date or officer"
                  onClick={() => onEdit(row.original.task)}
                >
                  <Pencil />
                </Button>
              ) : null,
          }),
        ]
      : []),
  ]);
}
