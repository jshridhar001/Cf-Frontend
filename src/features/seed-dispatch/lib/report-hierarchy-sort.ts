import type { SortingState } from '@tanstack/react-table';

export const HIERARCHY_COLUMN_IDS = ['_dispatchId', '_stopId', '_lineIndex'] as const;

export type HierarchyColumnId = (typeof HIERARCHY_COLUMN_IDS)[number];

export const HIERARCHY_COLUMN_ID_SET = new Set<string>(HIERARCHY_COLUMN_IDS);

export const HIERARCHY_SORT: SortingState = HIERARCHY_COLUMN_IDS.map((id) => ({
  id,
  desc: false,
}));

export function isHierarchyColumnId(id: string) {
  return HIERARCHY_COLUMN_ID_SET.has(id);
}

export function stripHierarchySorting(sorting: SortingState): SortingState {
  return sorting.filter((entry) => !isHierarchyColumnId(entry.id));
}

export function withHierarchySorting(sorting: SortingState): SortingState {
  return [...stripHierarchySorting(sorting), ...HIERARCHY_SORT];
}
