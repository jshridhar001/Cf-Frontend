export const coldStorageKeys = {
  all: ['cold-storage'] as const,
  gatePasses: () => [...coldStorageKeys.all, 'gate-passes'] as const,
};
