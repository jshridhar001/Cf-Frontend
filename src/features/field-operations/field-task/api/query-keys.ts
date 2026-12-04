export const fieldTaskKeys = {
  all: ['field-operations', 'field-tasks'] as const,
  list: () => [...fieldTaskKeys.all, 'list'] as const,
};
