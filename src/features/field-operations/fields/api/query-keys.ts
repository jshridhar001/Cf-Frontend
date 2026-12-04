export const fieldMasterKeys = {
  all: ['field-operations', 'field-master'] as const,
  list: () => [...fieldMasterKeys.all, 'list'] as const,
};
