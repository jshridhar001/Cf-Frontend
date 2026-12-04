import { format, parseISO } from 'date-fns';
import type { FieldMaster } from '@/features/field-operations/fields/types';

export function formatFieldDate(value: string | null | undefined) {
  if (!value) return null;
  const date = parseISO(value.slice(0, 10));
  if (Number.isNaN(date.getTime())) return value;
  return format(date, 'd MMM yyyy');
}

export function formatFieldDateRange(start: string | null, end: string | null) {
  const startLabel = formatFieldDate(start);
  const endLabel = formatFieldDate(end);
  if (startLabel && endLabel && startLabel !== endLabel) return `${startLabel} – ${endLabel}`;
  return startLabel ?? endLabel;
}

export function formatStripTestType(type: string) {
  if (type === 'PRE_DEHAULMING') return 'Pre-dehaulming';
  if (type === 'POST_DEHAULMING') return 'Post-dehaulming';
  return type;
}

export function fieldHasActivity(field: FieldMaster) {
  return (
    field.plantations.length > 0 ||
    field.irrigations.length > 0 ||
    field.dehaulmings.length > 0 ||
    field.rougings.length > 0 ||
    field.stripTestGroups.length > 0 ||
    field.fieldVisits.length > 0
  );
}

export function fieldMatchesQuery(field: FieldMaster, query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [field.name, field.farmer.name, field.farmer.accountNumber, field.assignedOfficer.name]
    .join(' ')
    .toLowerCase()
    .includes(needle);
}
