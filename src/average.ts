/**
 * Average-cost gain as an exact fraction, next to FIFO on the same lots.
 * Not tax advice. Not a replacement for runFifo. The two numbers disagree
 * as soon as two lots have different unit costs.
 *
 * Lots are in age order: index 0 is the oldest.
 */

export type CostLot = { quantity: bigint; unitCost: bigint };

function assertLots(lots: readonly CostLot[], sellQty: bigint, sellPrice: bigint): bigint {
  if (sellQty <= 0n) throw new Error("sell quantity must be positive");
  if (sellPrice < 0n) throw new Error("sell price must not be negative");
  let held = 0n;
  for (const lot of lots) {
    if (lot.quantity <= 0n) throw new Error("lot quantity must be positive");
    if (lot.unitCost < 0n) throw new Error("unit cost must not be negative");
    held += lot.quantity;
  }
  if (sellQty > held) throw new Error("sell quantity exceeds open lots");
  return held;
}

/** Oldest lots first. Integer gain, because each lot has an integer unit cost. */
export function fifoGain(lots: readonly CostLot[], sellQty: bigint, sellPrice: bigint): bigint {
  assertLots(lots, sellQty, sellPrice);
  let left = sellQty;
  let gain = 0n;
  for (const lot of lots) {
    if (left === 0n) break;
    const take = lot.quantity < left ? lot.quantity : left;
    gain += take * (sellPrice - lot.unitCost);
    left -= take;
  }
  return gain;
}

/**
 * One blended cost. Gain is (proceeds * totalQty - sellQty * totalCost) / totalQty.
 * The fraction is not reduced on purpose: the denominator stays the quantity you held,
 * so 26/3 is visible as "two units out of three" rather than a rounded 8.666.
 */
export function averageGain(
  lots: readonly CostLot[],
  sellQty: bigint,
  sellPrice: bigint,
): { num: bigint; den: bigint } {
  const held = assertLots(lots, sellQty, sellPrice);
  let totalCost = 0n;
  for (const lot of lots) totalCost += lot.quantity * lot.unitCost;
  const num = sellQty * sellPrice * held - sellQty * totalCost;
  return { num, den: held };
}
