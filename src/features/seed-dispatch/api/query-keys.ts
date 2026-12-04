export const seedDispatchKeys = {
  all: ['seed-dispatch'] as const,
  list: () => [...seedDispatchKeys.all, 'list'] as const,
  dispatchable: () => [...seedDispatchKeys.all, 'dispatchable'] as const,
};
