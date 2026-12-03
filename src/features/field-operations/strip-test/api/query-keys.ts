export const stripTestKeys = {
  all: ['field-operations', 'strip-test-groups'] as const,
  list: () => [...stripTestKeys.all, 'list'] as const,
};
