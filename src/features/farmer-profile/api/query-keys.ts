export const farmerProfileKeys = {
  all: ['farmer-profile'] as const,
  detail: (farmerId: string) => [...farmerProfileKeys.all, farmerId] as const,
};
