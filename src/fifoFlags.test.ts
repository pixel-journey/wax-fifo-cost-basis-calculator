import { describe, expect, it } from "vitest";
import { runFifo } from "./fifo";
import { hasUnmatchedWarning, isFlat, isGain, isLoss, openLotCount, sampleResult } from "./fifoFlags";

describe("fifo flags", () => {
  it("locks a partial sale and an unmatched disposal", () => {
    const sample = sampleResult();
    expect(isGain(sample)).toBe(true);
    expect(sample.totalRealizedGain).toBe(1);
    expect(openLotCount(sample)).toBe(1);
    expect(isLoss(sample)).toBe(false);
    expect(isFlat(sample)).toBe(false);

    const unmatched = runFifo([
      { id: "sell", at: "2026-01-02T00:00:00Z", asset: "PXJ", kind: "dispose", quantity: 1, unitPrice: 2 },
    ]);
    expect(hasUnmatchedWarning(unmatched)).toBe(true);
    expect(isFlat(unmatched)).toBe(true);
  });
});
