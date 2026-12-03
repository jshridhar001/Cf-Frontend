export const dehaulmingKeys = {
  all: ['field-operations', 'dehaulmings'] as const,
  list: () => [...dehaulmingKeys.all, 'list'] as const,
};
