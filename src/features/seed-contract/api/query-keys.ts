export const seedContractKeys = {
  all: ['seed-contract'] as const,
  list: () => [...seedContractKeys.all, 'list'] as const,
};
