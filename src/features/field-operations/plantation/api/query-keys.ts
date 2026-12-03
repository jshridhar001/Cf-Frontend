export const plantationKeys = {
  all: ['field-operations', 'plantations'] as const,
  list: () => [...plantationKeys.all, 'list'] as const,
};
