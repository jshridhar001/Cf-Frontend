export const farmerStockKeys = {
  all: ['farmers', 'stock'] as const,
  byFarmer: (farmerId: string) => [...farmerStockKeys.all, farmerId] as const,
};
