import { format, parseISO } from 'date-fns';
import type { CfFarmerEntry } from '@/features/cf-report/types';

export function formatReportDate(value: string | null | undefined) {
  if (!value) return null;
  const date = parseISO(value.slice(0, 10));
  if (Number.isNaN(date.getTime())) return value;
  return format(date, 'd MMM yyyy');
}

export function formatReportDateTime(value: string | null | undefined) {
  if (!value) return null;
  const date = parseISO(value);
  if (Number.isNaN(date.getTime())) return value;
  return format(date, 'd MMM yyyy, h:mm a');
}

/** `IN_TRANSIT` -> `In transit`. */
export function formatEnumLabel(value: string | null | undefined) {
  if (!value) return null;
  const words = value.toLowerCase().replace(/_/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function formatQuantity(value: number | string | null | undefined) {
  if (value == null || value === '') return null;
  return String(value);
}

function parseAmount(value: number | string | null | undefined) {
  if (value == null) return 0;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export type SummaryTotals = {
  contractedBags: number;
  contractedAcres: number;
  requisitionedBags: number;
  requisitionedAcres: number;
  dispatchedBags: number;
  dispatchedAcres: number;
  remainingBags: number;
  remainingAcres: number;
  remainingToRequestBags: number;
  remainingToRequestAcres: number;
  totalAcres: number;
  totalAcresPlanted: number;
  rejectedRequisitions: number;
};

/** Adds up every farmer's `summary`. Quantities a farmer has no figure for count as zero. */
export function sumSummaries(farmers: CfFarmerEntry[]): SummaryTotals {
  const totals: SummaryTotals = {
    contractedBags: 0,
    contractedAcres: 0,
    requisitionedBags: 0,
    requisitionedAcres: 0,
    dispatchedBags: 0,
    dispatchedAcres: 0,
    remainingBags: 0,
    remainingAcres: 0,
    remainingToRequestBags: 0,
    remainingToRequestAcres: 0,
    totalAcres: 0,
    totalAcresPlanted: 0,
    rejectedRequisitions: 0,
  };

  for (const { summary } of farmers) {
    totals.contractedBags += parseAmount(summary.contractedBags);
    totals.contractedAcres += parseAmount(summary.contractedAcres);
    totals.requisitionedBags += parseAmount(summary.requisitionedBags);
    totals.requisitionedAcres += parseAmount(summary.requisitionedAcres);
    totals.dispatchedBags += parseAmount(summary.dispatchedBags);
    totals.dispatchedAcres += parseAmount(summary.dispatchedAcres);
    totals.remainingBags += parseAmount(summary.remainingBags);
    totals.remainingAcres += parseAmount(summary.remainingAcres);
    totals.remainingToRequestBags += parseAmount(summary.remainingToRequestBags);
    totals.remainingToRequestAcres += parseAmount(summary.remainingToRequestAcres);
    totals.totalAcres += parseAmount(summary.totalAcres);
    totals.totalAcresPlanted += parseAmount(summary.totalAcresPlanted);
    totals.rejectedRequisitions += summary.rejectedRequisitions;
  }

  return totals;
}

/** Whole numbers stay whole; fractional totals are rounded to two places. */
export function formatTotal(value: number) {
  const rounded = Math.round(value * 100) / 100;
  return rounded.toLocaleString('en-IN', { maximumFractionDigits: 2 });
}
