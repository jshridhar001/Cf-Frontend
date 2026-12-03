export const irrigationKeys = {
  all: ['field-operations', 'irrigations'] as const,
  list: () => [...irrigationKeys.all, 'list'] as const,
};
