import type { StockTransfer } from '@/features/transfer-stock/types';

export type TransferReportRow = {
  id: string;
  transferId: string;
  transferDate: string | null;
  createdAt: string;
  status: string;
  fromFarmerName: string;
  toFarmerName: string;
  toLocation: string;
  truckNumber: string;
  varietyName: string;
  sizeName: string;
  generationName: string;
  bags: number;
  remarks: string | null;
};

export function transferReportRows(transfers: StockTransfer[]): TransferReportRow[] {
  return transfers.flatMap((transfer) =>
    transfer.lines.map((line) => ({
      id: line.id,
      transferId: transfer.id,
      transferDate: transfer.transferDate ?? null,
      createdAt: transfer.createdAt,
      status: String(transfer.status),
      fromFarmerName: transfer.fromFarmer.name,
      toFarmerName: transfer.toFarmer.name,
      toLocation: transfer.toLocation,
      truckNumber: transfer.truckNumber,
      varietyName: line.variety.name,
      sizeName: line.size.name,
      generationName: line.generation.name,
      bags: line.bagQuantity,
      remarks: transfer.remarks ?? null,
    })),
  );
}
