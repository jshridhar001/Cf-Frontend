import {
  isStockTransferStatus,
  type StockTransfer,
  type StockTransferStatus,
  totalTransferBags,
} from '@/features/transfer-stock/types';

export type TransferStatusTotals = Record<StockTransferStatus | 'all', { count: number; bags: number }>;

export type TransferBreakdownRow = {
  id: string;
  name: string;
  count: number;
  bags: number;
};

export type TransferAnalytics = {
  byStatus: TransferStatusTotals;
  byVariety: TransferBreakdownRow[];
  byFromFarmer: TransferBreakdownRow[];
};

function emptyStatusTotals(): TransferStatusTotals {
  return {
    all: { count: 0, bags: 0 },
    PENDING: { count: 0, bags: 0 },
    RECEIVED: { count: 0, bags: 0 },
    NULL: { count: 0, bags: 0 },
  };
}

function bumpBreakdown(
  map: Map<string, TransferBreakdownRow>,
  id: string,
  name: string,
  bags: number,
) {
  const existing = map.get(id);
  if (existing) {
    existing.count += 1;
    existing.bags += bags;
    return;
  }
  map.set(id, { id, name, count: 1, bags });
}

function sortBreakdown(rows: TransferBreakdownRow[]) {
  return rows.sort((a, b) => b.bags - a.bags || a.name.localeCompare(b.name));
}

export function computeTransferAnalytics(transfers: StockTransfer[]): TransferAnalytics {
  const byStatus = emptyStatusTotals();
  const varietyMap = new Map<string, TransferBreakdownRow>();
  const fromFarmerMap = new Map<string, TransferBreakdownRow>();

  for (const transfer of transfers) {
    const bags = totalTransferBags(transfer);
    byStatus.all.count += 1;
    byStatus.all.bags += bags;

    if (isStockTransferStatus(transfer.status)) {
      byStatus[transfer.status].count += 1;
      byStatus[transfer.status].bags += bags;
    }

    bumpBreakdown(
      fromFarmerMap,
      transfer.fromFarmerId,
      transfer.fromFarmer.name,
      bags,
    );

    for (const line of transfer.lines) {
      bumpBreakdown(varietyMap, line.varietyId, line.variety.name, line.bagQuantity);
    }
  }

  return {
    byStatus,
    byVariety: sortBreakdown([...varietyMap.values()]),
    byFromFarmer: sortBreakdown([...fromFarmerMap.values()]),
  };
}
