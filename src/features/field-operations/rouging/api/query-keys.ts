export const rougingKeys = {
  all: ['field-operations', 'rougings'] as const,
  list: () => [...rougingKeys.all, 'list'] as const,
};
