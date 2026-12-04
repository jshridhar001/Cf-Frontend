export const fieldVisitKeys = {
  all: ['field-operations', 'field-visits'] as const,
  list: () => [...fieldVisitKeys.all, 'list'] as const,
};
