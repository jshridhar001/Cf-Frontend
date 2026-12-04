export const farmerFieldKeys = {
  all: ['farmer-fields'] as const,
  list: () => [...farmerFieldKeys.all, 'list'] as const,
  detail: (id: string) => [...farmerFieldKeys.all, 'detail', id] as const,
};
