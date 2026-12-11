/**
 * Flags on a FIFO result. Not tax advice. Hyperion is not parsed.
 */

import { runFifo } from "./fifo";
import type { FifoResult, LedgerEvent } from "./types";

export function isGain(result: FifoResult): boolean {
  return result.totalRealizedGain > 0;
}

export function isLoss(result: FifoResult): boolean {
  return result.totalRealizedGain < 0;
}

export function isFlat(result: FifoResult): boolean {
  return result.totalRealizedGain === 0;
}

export function openLotCount(result: FifoResult): number {
  return result.byAsset.reduce((sum, report) => sum + report.openLots.length, 0);
}

export function hasUnmatchedWarning(result: FifoResult): boolean {
  return result.warnings.some((line) => line.includes("no open lot"));
}

/** Buy 2 at 1, sell 1 at 2. Oldest lot first. One unit stays open. */
export const SAMPLE_LEDGER: LedgerEvent[] = [
  { id: "buy", at: "2026-01-01T00:00:00Z", asset: "PXJ", kind: "acquire", quantity: 2, unitPrice: 1 },
  { id: "sell", at: "2026-01-02T00:00:00Z", asset: "PXJ", kind: "dispose", quantity: 1, unitPrice: 2 },
];

export function sampleResult(): FifoResult {
  return runFifo(SAMPLE_LEDGER);
}
