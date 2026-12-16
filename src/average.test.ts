import { describe, expect, it } from "vitest";
import { averageGain, fifoGain } from "./average";

const TWO_PRICES = [
  { quantity: 2n, unitCost: 10n },
  { quantity: 1n, unitCost: 12n },
];

describe("FIFO and average cost on the same lots", () => {
  it("the first unit sold is not the blended cost", () => {
    expect(fifoGain(TWO_PRICES, 1n, 15n)).toBe(5n);
    expect(averageGain(TWO_PRICES, 1n, 15n)).toEqual({ num: 13n, den: 3n });
  });

  it("selling both of the cheap lot still leaves the expensive lot out of FIFO", () => {
    expect(fifoGain(TWO_PRICES, 2n, 15n)).toBe(10n);
    expect(averageGain(TWO_PRICES, 2n, 15n)).toEqual({ num: 26n, den: 3n });
  });

  it("one lot makes the two methods agree", () => {
    const only = [{ quantity: 2n, unitCost: 10n }];
    expect(fifoGain(only, 2n, 15n)).toBe(10n);
    // 20/2 is 10. The denominator stays the quantity held, so it is not reduced to 1.
    expect(averageGain(only, 2n, 15n)).toEqual({ num: 20n, den: 2n });
  });

  it("refuses a sale larger than the lots", () => {
    expect(() => fifoGain(TWO_PRICES, 4n, 15n)).toThrow(/exceeds/);
    expect(() => averageGain(TWO_PRICES, 4n, 15n)).toThrow(/exceeds/);
  });
});
