export type ProfileKind = 'farmer' | 'family';

export type FarmerStockRow = {
  id: string;
  farmerId: string;
  varietyId: string;
  sizeId: string;
  generationId: string;
  balance: string;
  variety: { id: string; name: string };
  size: { id: string; name: string };
  generation: { id: string; name: string };
};

export type FarmerStockResponse = {
  success: boolean;
  data: FarmerStockRow[];
};
